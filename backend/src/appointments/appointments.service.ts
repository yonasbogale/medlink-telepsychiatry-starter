import { Injectable } from '@nestjs/common';
import { AppointmentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(hospitalSlug?: string) {
    const rows = await this.prisma.appointment.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      include: {
        patient: { include: { user: { select: { fullName: true } } } },
        institution: { select: { name: true, slug: true } },
      },
      orderBy: { scheduledAt: 'asc' },
      take: 30,
    });

    const clinicians = await this.prisma.user.findMany({
      where: { role: 'DOCTOR' },
      select: { id: true, fullName: true },
    });
    const clinicianMap = new Map(clinicians.map((c) => [c.id, c.fullName]));

    return {
      data: rows.map((r) => ({
        id: r.id,
        patientId: r.patientId,
        patientName: r.patient.user.fullName,
        clinicianName: clinicianMap.get(r.clinicianId) ?? 'Dr. Hana Bekele',
        hospital: r.institution.name,
        hospitalSlug: r.institution.slug,
        visitType: r.visitType,
        scheduledAt: r.scheduledAt,
        status: r.status,
      })),
    };
  }

  async create(input: {
    patientId?: string;
    patientName?: string;
    phone?: string;
    hospitalSlug?: string;
    visitType?: string;
    scheduledAt?: string;
  }) {
    const institution =
      (await this.prisma.institution.findUnique({
        where: { slug: input.hospitalSlug ?? 'amanuel' },
      })) ?? (await this.prisma.institution.findFirst());

    if (!institution) {
      throw new Error('No institution configured');
    }

    let patientId = input.patientId;
    if (!patientId) {
      const user = await this.prisma.user.create({
        data: {
          fullName: input.patientName ?? 'Walk-in Patient',
          email: `booking.${Date.now()}@patient.medlink.et`,
          passwordHash: 'demo_hash_only',
          role: 'PATIENT',
          institutionId: institution.id,
        },
      });
      const patient = await this.prisma.patient.create({
        data: {
          userId: user.id,
          institutionId: institution.id,
          phone: input.phone ?? '+251911000000',
        },
      });
      patientId = patient.id;
    }

    const clinician = await this.prisma.user.findFirst({
      where: { role: 'DOCTOR' },
    });

    const created = await this.prisma.appointment.create({
      data: {
        institutionId: institution.id,
        patientId,
        clinicianId: clinician?.id ?? 'default-clinician',
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : new Date(Date.now() + 3600_000),
        visitType: input.visitType ?? 'Telepsychiatry Consultation',
        status: 'REQUESTED',
      },
    });

    return { message: 'Appointment booked in Supabase PostgreSQL.', data: created };
  }

  async updateStatus(id: string, status: AppointmentStatus) {
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status },
    });
    return { message: `Appointment updated to ${status}`, data: updated };
  }
}
