import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { techniques, trainingProgress } from '../../database/schema';

@Injectable()
export class TrainingService {
  constructor(@Inject(DATABASE_CONNECTION) private db: any) {}

  async getAllTechniques() {
    return this.db.select().from(techniques);
  }

  async getTechnique(id: string) {
    const [technique] = await this.db
      .select()
      .from(techniques)
      .where(eq(techniques.id, id))
      .limit(1);
    return technique;
  }

  async getProgress(userId: string) {
    return this.db
      .select()
      .from(trainingProgress)
      .where(eq(trainingProgress.userId, userId));
  }

  async updateProgress(userId: string, techniqueId: string, score: number) {
    const [existing] = await this.db
      .select()
      .from(trainingProgress)
      .where(
        and(
          eq(trainingProgress.userId, userId),
          eq(trainingProgress.techniqueId, techniqueId),
        ),
      )
      .limit(1);

    if (existing) {
      const newDifficulty = this.calculateNewDifficulty(
        existing.currentDifficulty,
        score,
      );
      return this.db
        .update(trainingProgress)
        .set({
          gamesPlayed: existing.gamesPlayed + 1,
          score: (existing.score + score) / 2,
          currentDifficulty: newDifficulty,
          lastPlayedAt: new Date(),
        })
        .where(eq(trainingProgress.id, existing.id))
        .returning();
    }

    return this.db
      .insert(trainingProgress)
      .values({
        userId,
        techniqueId,
        currentDifficulty: 1,
        gamesPlayed: 1,
        score,
        lastPlayedAt: new Date(),
      })
      .returning();
  }

  private calculateNewDifficulty(current: number, score: number): number {
    if (score >= 80) return Math.min(current + 2, 10);
    if (score >= 60) return Math.min(current + 1, 10);
    if (score >= 40) return current;
    return Math.max(current - 1, 1);
  }
}
