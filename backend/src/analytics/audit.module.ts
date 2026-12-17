import { Global, Injectable, Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(entry: {
    institutionId?: string;
    actor: string;
    action: string;
    target: string;
    hospital: string;
    severity?: 'INFO' | 'WARNING' | 'CRITICAL';
  }) {
    return this.prisma.auditLog.create({
      data: {
        institutionId: entry.institutionId,
        actor: entry.actor,
        action: entry.action,
        target: entry.target,
        hospital: entry.hospital,
        severity: entry.severity ?? 'INFO',
      },
    });
  }

  async list(institutionId?: string) {
    const rows = await this.prisma.auditLog.findMany({
      where: institutionId ? { institutionId } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 60,
    });
    return rows.map((r) => ({
      id: r.id,
      actor: r.actor,
      action: r.action,
      target: r.target,
      hospital: r.hospital,
      severity: r.severity,
      timestamp: r.createdAt.toISOString(),
    }));
  }
}

@Global()
@Module({
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
