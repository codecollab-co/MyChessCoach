import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AnalysisService } from './analysis.service';
import { AnalysisController } from './analysis.controller';
import { AnalysisProcessor } from './processors/analysis.processor';
import { EngineModule } from '../engine/engine.module';

@Module({
  imports: [BullModule.registerQueue({ name: 'analysis' }), EngineModule],
  controllers: [AnalysisController],
  providers: [AnalysisService, AnalysisProcessor],
  exports: [AnalysisService],
})
export class AnalysisModule {}
