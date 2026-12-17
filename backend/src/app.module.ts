import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { RealtimeModule } from './realtime/realtime.module';
import { HealthModule } from './health/health.module';
import { OverviewModule } from './overview/overview.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { PatientsModule } from './patients/patients.module';
import { TelemedicineModule } from './telemedicine/telemedicine.module';
import { ClinicalRecordsModule } from './clinical-records/clinical-records.module';
import { PharmacyModule } from './pharmacy/pharmacy.module';
import { BillingModule } from './billing/billing.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AuditModule } from './analytics/audit.module';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    AuditModule,
    RealtimeModule,
    HealthModule,
    OverviewModule,
    AppointmentsModule,
    PatientsModule,
    TelemedicineModule,
    ClinicalRecordsModule,
    PharmacyModule,
    BillingModule,
    NotificationsModule,
    AnalyticsModule,
    AuthModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
