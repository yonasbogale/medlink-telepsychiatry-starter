import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [RealtimeModule],
  controllers: [AnalyticsController],
})
export class AnalyticsModule {}
