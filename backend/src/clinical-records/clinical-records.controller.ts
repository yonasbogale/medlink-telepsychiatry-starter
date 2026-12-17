import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ClinicalWorkflowStage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../analytics/audit.module';

@ApiTags('clinical-records')
@Controller('clinical-records')
export class ClinicalRecordsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  async list(@Query('hospitalSlug') hospitalSlug?: string) {
    const records = await this.prisma.clinicalRecord.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      include: { patient: { include: { user: { select: { fullName: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return {
      data: records.map((r) => ({
        id: r.id,
        patientId: r.patientId,
        patient: r.patient.user.fullName,
        clinicianName: r.clinicianName,
        mseSummary: r.mseSummary,
        assessment: r.assessment,
        plan: r.plan,
        confidential: r.confidential,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  @Post()
  async create(
    @Body()
    body: {
      patientId?: string;
      patient?: string;
      clinicianName?: string;
      mseSummary?: string;
      assessment: string;
      plan: string;
      hospitalSlug?: string;
    },
  ) {
    let patient = body.patientId
      ? await this.prisma.patient.findUnique({
          where: { id: body.patientId },
          include: { user: true, institution: true },
        })
      : await this.prisma.patient.findFirst({
          where: body.hospitalSlug ? { institution: { slug: body.hospitalSlug } } : undefined,
          include: { user: true, institution: true },
        });

    if (!patient) {
      return { statusCode: 404, message: 'Patient not found for clinical record' };
    }

    const item = await this.prisma.clinicalRecord.create({
      data: {
        institutionId: patient.institutionId,
        patientId: patient.id,
        clinicianName: body.clinicianName ?? 'Dr. Hana Bekele',
        mseSummary: body.mseSummary,
        assessment: body.assessment,
        plan: body.plan,
        confidential: true,
      },
    });

    await this.audit.record({
      institutionId: patient.institutionId,
      actor: item.clinicianName,
      action: 'EMR_ASSESSMENT_SAVED',
      target: `${patient.user.fullName} — ${body.assessment}`,
      hospital: patient.institution.name,
      severity: 'INFO',
    });

    return {
      message: 'Clinical record saved to Supabase PostgreSQL.',
      data: { ...item, patient: patient.user.fullName },
    };
  }

  @Post('ai-assist-draft')
  async aiAssistDraft(
    @Body() body: { notes: string; clinician?: string; hospitalSlug?: string },
  ) {
    const inst = body.hospitalSlug
      ? await this.prisma.institution.findUnique({ where: { slug: body.hospitalSlug } })
      : await this.prisma.institution.findFirst();

    if (inst) {
      await this.prisma.aIUsageLog.create({
        data: {
          institutionId: inst.id,
          clinician: body.clinician ?? 'Clinician',
          feature: 'SOAP_DRAFT_ASSISTANT',
          reviewed: false,
        },
      });
      await this.audit.record({
        institutionId: inst.id,
        actor: body.clinician ?? 'Clinician',
        action: 'AI_SOAP_DRAFT_GENERATED',
        target: 'Clinician-reviewed documentation draft',
        hospital: inst.name,
        severity: 'INFO',
      });
    }

    return {
      disclaimer:
        'AI assists clinician documentation only. Never used for independent diagnosis or prescribing.',
      data: {
        structuredSummary: `SOAP Draft — Subjective: ${body.notes || 'No notes entered'}. Objective: Patient engaged in telepsychiatry session. Plan: Clinician review & patient follow-up required.`,
        requiresClinicianSignOff: true,
      },
    };
  }

  @Get('emr')
  async getEmrProfiles(@Query('hospitalSlug') hospitalSlug?: string) {
    const patients = await this.prisma.patient.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      include: {
        user: { select: { fullName: true } },
        historyEntries: { orderBy: { recordedAt: 'desc' }, take: 20 },
        assessments: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
      orderBy: { user: { createdAt: 'asc' } },
      take: 25,
    });

    return {
      data: patients.map((p) => ({
        patientId: p.id,
        patientName: p.user.fullName,
        gender: p.gender ?? 'Unspecified',
        bloodType: p.bloodType ?? 'O+',
        stage: p.workflowStage,
        vitals: {
          bp: p.bp ?? '120/80 mmHg',
          hr: p.heartRate ?? '72 bpm',
          temp: p.temperature ?? '36.6 °C',
          weight: p.weight ?? '65 kg',
        },
        history: p.historyEntries.map((h) => ({
          id: h.id,
          category: h.category,
          title: h.title,
          details: h.details,
          date: h.recordedAt.toISOString().slice(0, 10),
          recordedBy: h.recordedBy,
        })),
        assessments: p.assessments,
      })),
    };
  }

  @Post('emr/:patientId/vitals')
  async updateVitals(
    @Param('patientId') patientId: string,
    @Body() body: { bp: string; hr: string; temp: string; weight: string },
  ) {
    const updated = await this.prisma.patient.update({
      where: { id: patientId },
      data: {
        bp: body.bp,
        heartRate: body.hr,
        temperature: body.temp,
        weight: body.weight,
      },
      include: { user: true, institution: true },
    });

    await this.audit.record({
      institutionId: updated.institutionId,
      actor: 'Triage Nurse / Clinician',
      action: 'EMR_VITALS_UPDATED',
      target: `${updated.user.fullName} (${body.bp}, ${body.hr})`,
      hospital: updated.institution.name,
      severity: 'INFO',
    });

    return { message: 'Vitals saved in Supabase PostgreSQL.', data: updated };
  }

  @Post('emr/:patientId/history')
  async addHistory(
    @Param('patientId') patientId: string,
    @Body()
    body: {
      category: string;
      title: string;
      details: string;
      recordedBy?: string;
    },
  ) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: true, institution: true },
    });
    if (!patient) {
      return { statusCode: 404, message: 'Patient not found' };
    }

    const entry = await this.prisma.medicalHistoryEntry.create({
      data: {
        patientId,
        category: body.category,
        title: body.title,
        details: body.details,
        recordedBy: body.recordedBy ?? 'Dr. Hana Bekele',
      },
    });

    await this.audit.record({
      institutionId: patient.institutionId,
      actor: entry.recordedBy,
      action: 'EMR_HISTORY_ADDED',
      target: `${patient.user.fullName} — [${entry.category}] ${entry.title}`,
      hospital: patient.institution.name,
      severity: 'INFO',
    });

    return { message: 'Medical history saved in Supabase PostgreSQL.', data: entry };
  }

  @Patch('emr/:patientId/stage')
  async updateStage(
    @Param('patientId') patientId: string,
    @Body() body: { stage: ClinicalWorkflowStage },
  ) {
    const updated = await this.prisma.patient.update({
      where: { id: patientId },
      data: { workflowStage: body.stage },
      include: { user: true, institution: true },
    });

    await this.audit.record({
      institutionId: updated.institutionId,
      actor: 'Care Team',
      action: 'CLINICAL_WORKFLOW_UPDATED',
      target: `${updated.user.fullName} → ${body.stage}`,
      hospital: updated.institution.name,
      severity: 'INFO',
    });

    return { message: `Workflow stage updated to ${body.stage}`, data: updated };
  }
}
