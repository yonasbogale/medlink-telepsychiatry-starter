import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list() {
    const rows = await this.prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
    });
    return { data: rows };
  }

  @Post('sms-preview')
  async smsPreview(@Body() body: { phone: string; language?: 'en' | 'am'; appointmentTime: string }) {
    const message =
      body.language === 'am'
        ? `ኔክሲ ሄልዝ፡ ቀጠሮዎ በ ${body.appointmentTime} ተይዟል።`
        : `Nexi Health: Your telepsychiatry appointment is scheduled for ${body.appointmentTime}.`;

    await this.prisma.notification.create({
      data: {
        recipient: body.phone,
        channel: 'SMS',
        language: body.language ?? 'en',
        message,
        status: 'QUEUED',
      },
    });

    return { data: { phone: body.phone, channel: 'SMS', preview: message } };
  }
}
