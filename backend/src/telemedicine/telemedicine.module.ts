import { Module } from '@nestjs/common';
import { TelemedicineController } from './telemedicine.controller';

@Module({ controllers: [TelemedicineController] })
export class TelemedicineModule {}
