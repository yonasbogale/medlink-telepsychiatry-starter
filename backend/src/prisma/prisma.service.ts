import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../auth/crypto.util';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
    await this.seedEnterpriseData();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  private async seedEnterpriseData() {
    let amanuel = await this.institution.findUnique({ where: { slug: 'amanuel' } });

    if (!amanuel) {
      amanuel = await this.institution.create({
        data: {
          name: 'Amanuel Mental Specialized Hospital',
          slug: 'amanuel',
          city: 'Addis Ababa',
          phone: '+251112757715',
          isVerified: true,
        },
      });
      await this.institution.createMany({
        data: [
          {
            name: "St. Paul's Hospital Millennium Medical College",
            slug: 'st-paul',
            city: 'Addis Ababa',
            isVerified: true,
          },
          {
            name: 'Jimma University Medical Center',
            slug: 'jimma',
            city: 'Jimma',
            isVerified: true,
          },
        ],
        skipDuplicates: true,
      });
    }

    const branchCount = await this.hospitalBranch.count({ where: { institutionId: amanuel.id } });
    if (branchCount === 0) {
      await this.hospitalBranch.createMany({
        data: [
          { institutionId: amanuel.id, name: 'Main Psychiatric Campus', location: 'Addis Ketema, Addis Ababa', isMain: true },
          { institutionId: amanuel.id, name: 'Telepsychiatry Outreach Wing', location: 'Lideta, Addis Ababa', isMain: false },
        ],
      });
      await this.department.createMany({
        data: [
          { institutionId: amanuel.id, name: 'Adult Psychiatry', code: 'PSY-ADULT' },
          { institutionId: amanuel.id, name: 'Clinical Psychology & CBT', code: 'PSY-CBT' },
          { institutionId: amanuel.id, name: 'Emergency Crisis Triage', code: 'ER-TRIAGE' },
          { institutionId: amanuel.id, name: 'Psychiatric Pharmacy', code: 'PHARM-01' },
        ],
      });
      await this.subscription.create({
        data: {
          institutionId: amanuel.id,
          plan: 'ENTERPRISE_PILOT',
          status: 'ACTIVE',
          monthlyEtb: 0,
          renewsAt: new Date(Date.now() + 90 * 86400_000),
        },
      });
    }

    const demoPass = hashPassword('medlink123');

    const seedUsers = [
      { email: 'superadmin@nexihealth.et', fullName: 'Dawit Bekele (Super Admin)', role: 'SUPER_ADMIN' as const, dept: 'Platform Governance' },
      { email: 'admin@amanuel.medlink.et', fullName: 'Yonas Getachew', role: 'HOSPITAL_ADMIN' as const, dept: 'Hospital Administration' },
      { email: 'hana.bekele@medlink.et', fullName: 'Dr. Hana Bekele', role: 'DOCTOR' as const, dept: 'Adult Psychiatry' },
      { email: 'samuel.t@medlink.et', fullName: 'Dr. Samuel Tesfaye', role: 'PSYCHOLOGIST' as const, dept: 'Clinical Psychology & CBT' },
      { email: 'tigist.nurse@medlink.et', fullName: 'Sr. Tigist Alemu', role: 'NURSE' as const, dept: 'Emergency Crisis Triage' },
      { email: 'dawit.pharm@medlink.et', fullName: 'Dawit Mekonnen', role: 'PHARMACIST' as const, dept: 'Psychiatric Pharmacy' },
      { email: 'meron.desk@medlink.et', fullName: 'Meron Tadesse', role: 'RECEPTIONIST' as const, dept: 'Patient Intake' },
    ];

    for (const u of seedUsers) {
      const existing = await this.user.findUnique({ where: { email: u.email } });
      if (!existing) {
        const created = await this.user.create({
          data: {
            fullName: u.fullName,
            email: u.email,
            passwordHash: demoPass,
            role: u.role,
            department: u.dept,
            institutionId: amanuel.id,
          },
        });
        if (u.role === 'DOCTOR' || u.role === 'PSYCHOLOGIST') {
          await this.doctorProfile.create({
            data: {
              userId: created.id,
              specialty: u.dept,
              licenseId: u.role === 'DOCTOR' ? 'ET-MD-4821' : 'ET-PSY-5190',
              isVerified: true,
            },
          });
        }
        if (u.role === 'NURSE') {
          await this.nurseProfile.create({
            data: {
              userId: created.id,
              licenseId: 'ET-RN-3104',
              ward: 'Tele-Triage Unit',
              isVerified: true,
            },
          });
        }
      }
    }

    const patientCount = await this.patient.count({ where: { institutionId: amanuel.id } });
    if (patientCount === 0) {
      const patUser = await this.user.create({
        data: {
          fullName: 'Abebe Tadesse',
          email: 'abebe.t@patient.medlink.et',
          passwordHash: demoPass,
          role: 'PATIENT',
          institutionId: amanuel.id,
        },
      });
      const pat = await this.patient.create({
        data: {
          userId: patUser.id,
          institutionId: amanuel.id,
          gender: 'Male',
          bloodType: 'O+',
          phone: '+251911234567',
          workflowStage: 'CONSULTATION',
          allergies: 'Penicillin (mild rash)',
          bp: '118/76 mmHg',
          heartRate: '74 bpm',
          temperature: '36.7 °C',
          weight: '68 kg',
        },
      });

      const drHana = await this.user.findUnique({ where: { email: 'hana.bekele@medlink.et' } });
      await this.appointment.create({
        data: {
          institutionId: amanuel.id,
          patientId: pat.id,
          clinicianId: drHana?.id ?? patUser.id,
          scheduledAt: new Date(Date.now() + 3600_000),
          status: 'CONFIRMED',
          visitType: 'Initial Psychiatric Assessment',
        },
      });

      await this.medicalHistoryEntry.createMany({
        data: [
          {
            patientId: pat.id,
            category: 'Past Psychiatric',
            title: 'Generalized Anxiety Episode (2024)',
            details: 'Responded well to structured CBT and sleep hygiene.',
            recordedBy: 'Dr. Hana Bekele',
          },
          {
            patientId: pat.id,
            category: 'Allergy',
            title: 'Penicillin',
            details: 'Mild skin rash reported in 2021.',
            recordedBy: 'Sr. Tigist Alemu',
          },
        ],
      });

      await this.clinicalRecord.create({
        data: {
          institutionId: amanuel.id,
          patientId: pat.id,
          clinicianName: 'Dr. Hana Bekele',
          mseSummary: 'Alert, cooperative, euthymic mood, coherent thought process.',
          assessment: 'PHQ-9: 11 (Moderate) · GAD-7: 8',
          plan: 'Weekly CBT + sleep hygiene follow-up',
          confidential: true,
        },
      });

      await this.prescription.create({
        data: {
          institutionId: amanuel.id,
          patientId: pat.id,
          clinicianName: 'Dr. Hana Bekele',
          medication: 'Sertraline 50mg',
          instructions: 'Once daily in the morning after meal',
          status: 'VERIFIED',
        },
      });
    }

    const invCount = await this.pharmacyInventory.count({ where: { institutionId: amanuel.id } });
    if (invCount === 0) {
      const med1 = await this.medication.create({
        data: { name: 'Sertraline', strength: '50mg', form: 'Tablet' },
      });
      const med2 = await this.medication.create({
        data: { name: 'Risperidone', strength: '2mg', form: 'Tablet' },
      });
      const med3 = await this.medication.create({
        data: { name: 'Fluoxetine', strength: '20mg', form: 'Capsule' },
      });
      await this.pharmacyInventory.createMany({
        data: [
          { institutionId: amanuel.id, medicationId: med1.id, stockQty: 240, reorderLevel: 40, expiresAt: new Date(Date.now() + 240 * 86400_000) },
          { institutionId: amanuel.id, medicationId: med2.id, stockQty: 18, reorderLevel: 30, expiresAt: new Date(Date.now() + 45 * 86400_000) },
          { institutionId: amanuel.id, medicationId: med3.id, stockQty: 160, reorderLevel: 30, expiresAt: new Date(Date.now() + 180 * 86400_000) },
        ],
      });
    }

    const txCount = await this.billingTransaction.count({ where: { institutionId: amanuel.id } });
    if (txCount === 0) {
      await this.billingTransaction.create({
        data: {
          institutionId: amanuel.id,
          patientName: 'Abebe Tadesse',
          provider: 'TELEBIRR',
          amountEtb: 500,
          reference: 'TB-2026-001',
          status: 'PAID',
        },
      });
    }
  }
}
