import { Injectable, Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { eq } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { gameAnalysis } from '../../database/schema';

@Injectable()
export class AnalysisService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
    @InjectQueue('analysis') private analysisQueue: Queue,
  ) {}

  async requestAnalysis(gameId: string, depth = 20) {
    const job = await this.analysisQueue.add('analyze-game', { gameId, depth });
    return { jobId: job.id };
  }

  async getAnalysis(gameId: string) {
    const [analysis] = await this.db
      .select()
      .from(gameAnalysis)
      .where(eq(gameAnalysis.gameId, gameId))
      .limit(1);
    return analysis;
  }
}
