import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrescriptionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../analytics/audit.module';

@ApiTags('pharmacy')
@Controller('pharmacy')
export class PharmacyController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get('prescriptions')
  async list(@Query('hospitalSlug') hospitalSlug?: string) {
    const rows = await this.prisma.prescription.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      include: { patient: { include: { user: { select: { fullName: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return {
      data: rows.map((r) => ({
        id: r.id,
        patientId: r.patientId,
        patient: r.patient.user.fullName,
        clinicianName: r.clinicianName,
        medication: r.medication,
        instructions: r.instructions,
        status: r.status,
        dispensedBy: r.dispensedBy,
        clinicianVerified: true,
      })),
    };
  }

  @Post('prescriptions')
  async create(
    @Body()
    body: {
      patientId?: string;
      patient?: string;
      medication: string;
      instructions: string;
      clinicianName?: string;
      hospitalSlug?: string;
    },
  ) {
    const patient = body.patientId
      ? await this.prisma.patient.findUnique({
          where: { id: body.patientId },
          include: { user: true, institution: true },
        })
      : await this.prisma.patient.findFirst({
          where: body.hospitalSlug ? { institution: { slug: body.hospitalSlug } } : undefined,
          include: { user: true, institution: true },
        });

    if (!patient) {
      return { statusCode: 404, message: 'Patient not found for prescription' };
    }

    const rx = await this.prisma.prescription.create({
      data: {
        institutionId: patient.institutionId,
        patientId: patient.id,
        clinicianName: body.clinicianName ?? 'Dr. Hana Bekele',
        medication: body.medication,
        instructions: body.instructions,
        status: 'VERIFIED',
      },
    });

    await this.audit.record({
      institutionId: patient.institutionId,
      actor: rx.clinicianName,
      action: 'PRESCRIPTION_ISSUED',
      target: `${patient.user.fullName} — ${rx.medication}`,
      hospital: patient.institution.name,
      severity: 'INFO',
    });

    return { message: 'Prescription saved to Supabase PostgreSQL.', data: rx };
  }

  @Patch('prescriptions/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: PrescriptionStatus; dispensedBy?: string },
  ) {
    const updated = await this.prisma.prescription.update({
      where: { id },
      data: {
        status: body.status,
        dispensedBy: body.dispensedBy ?? 'Dawit Mekonnen (Pharmacist)',
      },
      include: { institution: true },
    });

    await this.audit.record({
      institutionId: updated.institutionId,
      actor: updated.dispensedBy ?? 'Pharmacist',
      action: `PRESCRIPTION_${body.status}`,
      target: `${updated.id} — ${updated.medication}`,
      hospital: updated.institution.name,
      severity: 'INFO',
    });

    return { message: `Prescription marked as ${body.status}`, data: updated };
  }

  @Get('inventory')
  async getInventory(@Query('hospitalSlug') hospitalSlug?: string) {
    const items = await this.prisma.pharmacyInventory.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      include: { medication: true, institution: true },
      orderBy: { stockQty: 'asc' },
    });

    return {
      data: items.map((item) => ({
        id: item.id,
        name: item.medication.name,
        strength: item.medication.strength,
        form: item.medication.form,
        stockQty: item.stockQty,
        reorderLevel: item.reorderLevel,
        lowStock: item.stockQty <= item.reorderLevel,
        expiresAt: item.expiresAt.toISOString().slice(0, 10),
        expiringSoon: item.expiresAt.getTime() - Date.now() < 60 * 86400_000,
      })),
    };
  }
}
