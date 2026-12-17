import { Module } from '@nestjs/common';
import { ClinicalRecordsController } from './clinical-records.controller';

@Module({ controllers: [ClinicalRecordsController] })
export class ClinicalRecordsModule {}
