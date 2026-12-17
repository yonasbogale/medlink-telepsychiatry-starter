import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../analytics/audit.module';
import { hashPassword } from '../auth/crypto.util';

const ETHIOPIAN_PHONE_REGEX = /^(\+251|0)[79]\d{8}$/;

@ApiTags('patients')
@Controller('patients')
export class PatientsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  async list(@Query('hospitalSlug') hospitalSlug?: string) {
    const patients = await this.prisma.patient.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        institution: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { user: { createdAt: 'desc' } },
      take: 50,
    });

    return {
      data: patients.map((p) => ({
        id: p.id,
        fullName: p.user.fullName,
        email: p.user.email,
        phone: p.phone ?? '+251900000000',
        hospital: p.institution.name,
        hospitalSlug: p.institution.slug,
        workflowStage: p.workflowStage,
        consentSigned: true,
      })),
    };
  }

  @Post('register')
  async register(@Body() body: unknown) {
    const parsed = z
      .object({
        fullName: z.string().min(2),
        phone: z
          .string()
          .regex(ETHIOPIAN_PHONE_REGEX, 'Use Ethiopian phone format (+2519xxxxxxxx or 09xxxxxxxx)'),
        email: z.string().email().optional(),
        hospitalSlug: z.string().optional(),
        consentGranted: z.boolean().optional(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return {
        statusCode: 400,
        message: 'Invalid patient registration details',
        errors: parsed.error.flatten(),
      };
    }

    const slug = parsed.data.hospitalSlug ?? 'amanuel';
    const institution =
      (await this.prisma.institution.findUnique({ where: { slug } })) ??
      (await this.prisma.institution.findFirst());

    if (!institution) {
      return { statusCode: 404, message: 'No hospital institution found' };
    }

    const uniqueEmail =
      parsed.data.email ??
      `patient.${Date.now()}.${Math.floor(Math.random() * 1000)}@patient.medlink.et`;

    const user = await this.prisma.user.create({
      data: {
        fullName: parsed.data.fullName,
        email: uniqueEmail,
        passwordHash: hashPassword('medlink123'),
        role: 'PATIENT',
        institutionId: institution.id,
      },
    });

    const patient = await this.prisma.patient.create({
      data: {
        userId: user.id,
        institutionId: institution.id,
        phone: parsed.data.phone,
        workflowStage: parsed.data.consentGranted === false ? 'REGISTRATION' : 'CONSENT_INTAKE',
      },
    });

    if (parsed.data.consentGranted !== false) {
      await this.prisma.consentRecord.create({
        data: {
          institutionId: institution.id,
          patientId: patient.id,
          consentType: 'TELEPSYCHIATRY_INFORMED_CONSENT',
          granted: true,
        },
      });
    }

    await this.audit.record({
      institutionId: institution.id,
      actor: user.fullName,
      action: 'PATIENT_REGISTERED',
      target: `${user.fullName} (${parsed.data.phone})`,
      hospital: institution.name,
      severity: 'INFO',
    });

    return {
      message: 'Patient registered in Supabase PostgreSQL.',
      data: {
        id: patient.id,
        fullName: user.fullName,
        phone: patient.phone,
        hospital: institution.name,
        hospitalSlug: institution.slug,
      },
    };
  }
}
