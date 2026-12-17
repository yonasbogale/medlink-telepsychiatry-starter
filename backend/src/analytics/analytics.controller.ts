import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { EmergencySeverity, EmergencyStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from './audit.module';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @Get('hospitals')
  async hospitals() {
    const institutions = await this.prisma.institution.findMany({
      include: {
        branches: true,
        departments: true,
        subscriptions: { take: 1, orderBy: { createdAt: 'desc' } },
        _count: {
          select: { users: true, patients: true, appointments: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      data: institutions.map((h) => ({
        id: h.id,
        slug: h.slug,
        name: h.name,
        city: h.city,
        isVerified: h.isVerified,
        branches: h.branches.length,
        departments: h.departments.length,
        plan: h.subscriptions[0]?.plan ?? 'ENTERPRISE_PILOT',
        patients: h._count.patients,
        appointments: h._count.appointments,
        staff: h._count.users,
        auditCompliant: true,
      })),
    };
  }

  @Post('hospitals')
  async createHospital(@Body() body: { name: string; city?: string; slug?: string }) {
    const slug =
      body.slug?.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') ||
      body.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const created = await this.prisma.institution.create({
      data: {
        name: body.name.trim(),
        city: body.city?.trim() || 'Addis Ababa',
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        isVerified: true,
      },
    });

    await this.audit.record({
      institutionId: created.id,
      actor: 'Super Admin',
      action: 'HOSPITAL_CREATED',
      target: created.name,
      hospital: created.name,
      severity: 'INFO',
    });

    return { message: 'Hospital added to Supabase PostgreSQL.', data: created };
  }

  @Get('audit')
  async getAuditLogs(@Query('hospitalSlug') hospitalSlug?: string) {
    let institutionId: string | undefined;
    if (hospitalSlug) {
      const inst = await this.prisma.institution.findUnique({ where: { slug: hospitalSlug } });
      institutionId = inst?.id;
    }
    return { data: await this.audit.list(institutionId) };
  }

  @Get('emergencies')
  async getEmergencies(@Query('hospitalSlug') hospitalSlug?: string) {
    const rows = await this.prisma.emergencyTicket.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      include: { institution: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return {
      data: rows.map((r) => ({
        id: r.id,
        hospital: r.institution.name,
        patient: r.patientName,
        reason: r.reason,
        severity: r.severity,
        assignedClinician: r.assignedClinician,
        status: r.status,
        triggeredBy: r.triggeredBy,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  @Post('emergency')
  async logEmergency(
    @Body()
    body: {
      hospital: string;
      patient?: string;
      reason: string;
      severity?: EmergencySeverity;
      triggeredBy?: string;
    },
  ) {
    const patientName = body.patient?.trim() || 'Unspecified Patient';
    const reasonText =
      body.reason?.trim() || 'Immediate psychiatric crisis support requested';

    const inst =
      (await this.prisma.institution.findFirst({ where: { name: body.hospital } })) ??
      (await this.prisma.institution.findFirst());

    if (!inst) {
      return { statusCode: 404, message: 'Hospital not found' };
    }

    const existing = await this.prisma.emergencyTicket.findFirst({
      where: {
        institutionId: inst.id,
        patientName,
        reason: reasonText,
        status: { not: 'RESOLVED' },
      },
    });

    if (existing) {
      return {
        message: `Active alert already routed to ${existing.assignedClinician} (${existing.id})`,
        data: {
          ...existing,
          hospital: inst.name,
          patient: existing.patientName,
        },
      };
    }

    const onCallDoctor = await this.prisma.user.findFirst({
      where: { role: 'DOCTOR', institutionId: inst.id },
      select: { fullName: true },
    });

    const ticket = await this.prisma.emergencyTicket.create({
      data: {
        institutionId: inst.id,
        patientName,
        reason: reasonText,
        severity: body.severity ?? 'CRITICAL',
        assignedClinician: onCallDoctor?.fullName ?? 'Dr. Hana Bekele',
        status: 'OPEN',
        triggeredBy: body.triggeredBy ?? 'Portal User',
      },
    });

    await this.audit.record({
      institutionId: inst.id,
      actor: ticket.triggeredBy,
      action: 'EMERGENCY_ESCALATION_TRIGGERED',
      target: `${ticket.patientName} → ${ticket.assignedClinician} (${ticket.reason})`,
      hospital: inst.name,
      severity: 'CRITICAL',
    });

    const payload = {
      id: ticket.id,
      hospital: inst.name,
      patient: ticket.patientName,
      reason: ticket.reason,
      severity: ticket.severity,
      assignedClinician: ticket.assignedClinician,
      status: ticket.status,
      triggeredBy: ticket.triggeredBy,
      createdAt: ticket.createdAt.toISOString(),
    };

    this.realtime.server?.emit('emergency-alert', payload);

    return {
      message: `Routed to ${ticket.assignedClinician} (${ticket.id})`,
      data: payload,
    };
  }

  @Patch('emergencies/:id')
  async updateEmergency(
    @Param('id') id: string,
    @Body() body: { status: EmergencyStatus; actor?: string },
  ) {
    const ticket = await this.prisma.emergencyTicket.update({
      where: { id },
      data: {
        status: body.status,
        resolvedBy: body.status === 'RESOLVED' ? (body.actor ?? 'On-Call Psychiatrist') : undefined,
      },
      include: { institution: true },
    });

    await this.audit.record({
      institutionId: ticket.institutionId,
      actor: body.actor ?? 'On-Call Psychiatrist',
      action: `EMERGENCY_${body.status}`,
      target: `${ticket.id} (${ticket.patientName})`,
      hospital: ticket.institution.name,
      severity: body.status === 'RESOLVED' ? 'INFO' : 'WARNING',
    });

    this.realtime.server?.emit('emergency-updated', ticket);

    return {
      message: `Escalation ${id} marked as ${body.status}`,
      data: ticket,
    };
  }

  @Post('emergencies/resolve-all')
  async resolveAll(@Body() body: { actor?: string }) {
    const result = await this.prisma.emergencyTicket.updateMany({
      where: { status: { not: 'RESOLVED' } },
      data: {
        status: 'RESOLVED',
        resolvedBy: body?.actor ?? 'On-Call Psychiatrist',
      },
    });

    if (result.count > 0) {
      await this.audit.record({
        actor: body?.actor ?? 'On-Call Psychiatrist',
        action: 'EMERGENCY_RESOLVED_ALL',
        target: `${result.count} active escalation(s) resolved`,
        hospital: 'All Institutions',
        severity: 'INFO',
      });
      this.realtime.server?.emit('emergency-updated', { resolvedAll: true });
    }

    return { message: `Resolved ${result.count} active escalation(s).`, count: result.count };
  }
}
