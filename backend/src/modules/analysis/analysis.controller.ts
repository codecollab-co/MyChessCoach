import { Controller, Post, Get, Param, UseGuards } from '@nestjs/common';
import { AnalysisService } from './analysis.service';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';

@Controller('api/analysis')
@UseGuards(FirebaseAuthGuard)
export class AnalysisController {
  constructor(private analysisService: AnalysisService) {}

  @Post(':gameId')
  requestAnalysis(@Param('gameId') gameId: string) {
    return this.analysisService.requestAnalysis(gameId);
  }

  @Get(':gameId')
  getAnalysis(@Param('gameId') gameId: string) {
    return this.analysisService.getAnalysis(gameId);
  }
}
