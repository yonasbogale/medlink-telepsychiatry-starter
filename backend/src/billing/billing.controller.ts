import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentProvider, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../analytics/audit.module';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get('providers')
  providers() {
    return {
      data: [
        { id: 'telebirr', name: 'Telebirr', currency: 'ETB', status: 'SANDBOX_READY' },
        { id: 'cbe_birr', name: 'CBE Birr', currency: 'ETB', status: 'SANDBOX_READY' },
      ],
    };
  }

  @Get('transactions')
  async transactions(@Query('hospitalSlug') hospitalSlug?: string) {
    const rows = await this.prisma.billingTransaction.findMany({
      where: hospitalSlug ? { institution: { slug: hospitalSlug } } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return {
      data: rows.map((r) => ({
        id: r.id,
        provider: r.provider.toLowerCase(),
        amountEtb: r.amountEtb,
        patient: r.patientName,
        reference: r.reference,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  @Post('checkout')
  async checkout(
    @Body()
    body: {
      provider: 'telebirr' | 'cbe_birr';
      amountEtb: number;
      patient?: string;
      hospitalSlug?: string;
    },
  ) {
    const inst =
      (body.hospitalSlug
        ? await this.prisma.institution.findUnique({ where: { slug: body.hospitalSlug } })
        : null) ?? (await this.prisma.institution.findFirst());

    if (!inst) {
      return { statusCode: 404, message: 'No hospital configured' };
    }

    const provider: PaymentProvider = body.provider === 'cbe_birr' ? 'CBE_BIRR' : 'TELEBIRR';

    const tx = await this.prisma.billingTransaction.create({
      data: {
        institutionId: inst.id,
        patientName: body.patient ?? 'Patient Checkout',
        provider,
        amountEtb: body.amountEtb,
        reference: `${provider === 'TELEBIRR' ? 'TB' : 'CBE'}-${Date.now().toString().slice(-6)}`,
        status: 'INITIATED',
      },
    });

    await this.audit.record({
      institutionId: inst.id,
      actor: tx.patientName,
      action: 'PAYMENT_INITIATED',
      target: `${tx.provider} · ${tx.amountEtb} ETB (${tx.reference})`,
      hospital: inst.name,
      severity: 'INFO',
    });

    return {
      message: 'Payment initiated (connect merchant credentials for live settlement).',
      data: {
        id: tx.id,
        provider: tx.provider.toLowerCase(),
        amountEtb: tx.amountEtb,
        patient: tx.patientName,
        status: tx.status,
      },
    };
  }

  @Patch('transactions/:id')
  async reconcile(
    @Param('id') id: string,
    @Body() body: { status: PaymentStatus },
  ) {
    const tx = await this.prisma.billingTransaction.update({
      where: { id },
      data: { status: body.status },
      include: { institution: true },
    });

    await this.audit.record({
      institutionId: tx.institutionId,
      actor: 'Finance Admin / Reception',
      action: 'PAYMENT_RECONCILED',
      target: `${tx.id} → ${body.status}`,
      hospital: tx.institution.name,
      severity: 'INFO',
    });

    return { message: `Transaction ${id} marked as ${body.status}`, data: tx };
  }
}
