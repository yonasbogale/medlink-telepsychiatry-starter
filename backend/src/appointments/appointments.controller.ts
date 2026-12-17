import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AppointmentStatus } from '@prisma/client';
import { z } from 'zod';
import { AppointmentsService } from './appointments.service';

@ApiTags('appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  async getAll(@Query('hospitalSlug') hospitalSlug?: string) {
    return this.appointmentsService.findAll(hospitalSlug);
  }

  @Post()
  async create(
    @Body()
    body: {
      patientId?: string;
      patientName?: string;
      phone?: string;
      hospitalSlug?: string;
      visitType?: string;
      scheduledAt?: string;
    },
  ) {
    return this.appointmentsService.create(body);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: AppointmentStatus },
  ) {
    return this.appointmentsService.updateStatus(id, body.status);
  }

  @Post('validate')
  async validate(@Body() body: unknown) {
    const parsed = z
      .object({
        patientId: z.string().min(1),
        clinicianId: z.string().min(1),
        scheduledAt: z.string().datetime(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return {
        statusCode: 400,
        message: 'Invalid appointment details',
        errors: parsed.error.flatten(),
      };
    }

    return {
      statusCode: 200,
      message: 'Input validated',
    };
  }
}
