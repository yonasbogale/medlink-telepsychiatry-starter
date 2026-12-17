import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../analytics/audit.module';
import { hashPassword } from '../auth/crypto.util';

@ApiTags('overview')
@Controller('overview')
export class OverviewController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  async getOverview() {
    const [activePatients, availableDoctors, appointmentsToday, followUpsDue, hospitals] =
      await Promise.all([
        this.prisma.patient.count(),
        this.prisma.doctorProfile.count(),
        this.prisma.appointment.count(),
        this.prisma.appointment.count({ where: { status: 'REQUESTED' } }),
        this.prisma.institution.count(),
      ]);

    return {
      data: {
        hospitals,
        appointmentsToday,
        activePatients,
        availableDoctors,
        followUpsDue,
      },
    };
  }

  @Get('clinicians')
  async getClinicians(@Query('hospitalSlug') hospitalSlug?: string) {
    const doctors = await this.prisma.user.findMany({
      where: {
        role: { in: ['DOCTOR', 'PSYCHOLOGIST'] },
        ...(hospitalSlug ? { institution: { slug: hospitalSlug } } : {}),
      },
      include: { doctorProfile: true, institution: true },
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: doctors.map((d) => ({
        id: d.id,
        fullName: d.fullName,
        role: d.role,
        specialty: d.doctorProfile?.specialty ?? 'Psychiatry',
        licenseId: d.doctorProfile?.licenseId ?? 'VERIFIED',
        hospital: d.institution.name,
        verified: d.doctorProfile?.isVerified ?? true,
      })),
    };
  }

  @Post('clinicians')
  async addClinician(
    @Body()
    body: {
      fullName: string;
      specialty: string;
      licenseId: string;
      hospitalSlug?: string;
      role?: 'DOCTOR' | 'PSYCHOLOGIST';
    },
  ) {
    const institution =
      (await this.prisma.institution.findUnique({
        where: { slug: body.hospitalSlug ?? 'amanuel' },
      })) ?? (await this.prisma.institution.findFirst());

    if (!institution) {
      return { statusCode: 404, message: 'No hospital found' };
    }

    const email = `${body.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}.${Date.now().toString().slice(-4)}@medlink.et`;
    const created = await this.prisma.user.create({
      data: {
        fullName: body.fullName,
        email,
        passwordHash: hashPassword('medlink123'),
        role: body.role ?? 'DOCTOR',
        department: body.specialty,
        institutionId: institution.id,
        doctorProfile: {
          create: {
            specialty: body.specialty,
            licenseId: body.licenseId,
            isVerified: true,
          },
        },
      },
    });

    await this.audit.record({
      institutionId: institution.id,
      actor: 'Hospital Admin',
      action: 'CLINICIAN_VERIFIED',
      target: `${body.fullName} (${body.licenseId})`,
      hospital: institution.name,
      severity: 'INFO',
    });

    return { message: 'Clinician added & verified in Supabase PostgreSQL.', data: created };
  }

  @Get('staff')
  async getSupportStaff(@Query('hospitalSlug') hospitalSlug?: string) {
    const staff = await this.prisma.user.findMany({
      where: {
        role: { in: ['NURSE', 'PHARMACIST', 'RECEPTIONIST'] },
        ...(hospitalSlug ? { institution: { slug: hospitalSlug } } : {}),
      },
      include: { institution: true },
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: staff.map((s) => ({
        id: s.id,
        fullName: s.fullName,
        role: s.role,
        department: s.department ?? 'Clinical Support',
        hospital: s.institution.name,
        onDuty: s.isActive,
      })),
    };
  }

  @Post('staff')
  async addSupportStaff(
    @Body()
    body: {
      fullName: string;
      role: 'NURSE' | 'PHARMACIST' | 'RECEPTIONIST';
      department: string;
      hospitalSlug?: string;
    },
  ) {
    const institution =
      (await this.prisma.institution.findUnique({
        where: { slug: body.hospitalSlug ?? 'amanuel' },
      })) ?? (await this.prisma.institution.findFirst());

    if (!institution) {
      return { statusCode: 404, message: 'Hospital not found' };
    }

    const email = `${body.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}.${Date.now().toString().slice(-4)}@medlink.et`;
    const member = await this.prisma.user.create({
      data: {
        fullName: body.fullName,
        email,
        passwordHash: hashPassword('medlink123'),
        role: body.role as UserRole,
        department: body.department,
        institutionId: institution.id,
      },
    });

    await this.audit.record({
      institutionId: institution.id,
      actor: 'Hospital Admin',
      action: 'EMR_STAFF_ADDED',
      target: `${member.fullName} (${member.role})`,
      hospital: institution.name,
      severity: 'INFO',
    });

    return { message: 'EMR staff member saved to Supabase PostgreSQL.', data: member };
  }
}
