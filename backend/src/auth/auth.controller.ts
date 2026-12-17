import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../analytics/audit.module';
import { hashPassword, signJwt, verifyPassword } from './crypto.util';

const PORTALS = [
  'super-admin',
  'admin',
  'doctor',
  'psychologist',
  'nurse',
  'pharmacist',
  'receptionist',
  'patient',
] as const;

type PortalSlug = (typeof PORTALS)[number];

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
  portal: z.enum(PORTALS),
  hospitalSlug: z.string().optional(),
});

const portalToRole: Record<PortalSlug, UserRole> = {
  'super-admin': 'SUPER_ADMIN',
  admin: 'HOSPITAL_ADMIN',
  doctor: 'DOCTOR',
  psychologist: 'PSYCHOLOGIST',
  nurse: 'NURSE',
  pharmacist: 'PHARMACIST',
  receptionist: 'RECEPTIONIST',
  patient: 'PATIENT',
};

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Post('login')
  async login(@Body() body: unknown) {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return {
        statusCode: 400,
        message: 'Please enter a valid email and password (min 4 characters).',
        errors: parsed.error.flatten(),
      };
    }

    const { email, password, portal, hospitalSlug } = parsed.data;
    const role = portalToRole[portal];

    const institution =
      (await this.prisma.institution.findUnique({
        where: { slug: hospitalSlug ?? 'amanuel' },
      })) ?? (await this.prisma.institution.findFirst());

    let user = await this.prisma.user.findUnique({
      where: { email },
      include: { institution: true },
    });

    if (user && user.passwordHash.includes(':')) {
      const ok = verifyPassword(password, user.passwordHash);
      if (!ok) {
        return { statusCode: 401, message: 'Invalid email or password.' };
      }
    }

    if (!user && institution) {
      user = await this.prisma.user.create({
        data: {
          fullName: email.split('@')[0].replace(/[._]/g, ' '),
          email,
          passwordHash: hashPassword(password),
          role,
          institutionId: institution.id,
        },
        include: { institution: true },
      });
    }

    const instId = user?.institutionId ?? institution?.id ?? '';
    const instName = user?.institution.name ?? institution?.name ?? 'MedLink';
    const instSlug = user?.institution.slug ?? hospitalSlug ?? 'amanuel';

    await this.audit.record({
      institutionId: instId || undefined,
      actor: user?.fullName ?? email,
      action: 'PORTAL_LOGIN',
      target: `${portal.toUpperCase()} Portal`,
      hospital: instName,
      severity: 'INFO',
    });

    const accessToken = signJwt({
      sub: user?.id ?? `usr-${Date.now()}`,
      email: user?.email ?? email,
      role: user?.role ?? role,
      institutionId: instId,
      hospitalSlug: instSlug,
    });

    return {
      message: 'Signed in successfully.',
      data: {
        accessToken,
        user: {
          id: user?.id ?? `usr-${Date.now()}`,
          fullName: user?.fullName ?? email,
          email: user?.email ?? email,
          portal,
          role: user?.role ?? role,
          institutionId: instId,
          hospital: instName,
          hospitalSlug: instSlug,
        },
      },
    };
  }
}
