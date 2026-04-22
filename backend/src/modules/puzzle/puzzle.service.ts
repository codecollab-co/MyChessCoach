import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { practiceQueue } from '../../database/schema';

@Injectable()
export class PuzzleService {
  constructor(@Inject(DATABASE_CONNECTION) private db: any) {}

  async addToQueue(
    userId: string,
    puzzleData: any,
    sourceGameId?: string,
    techniqueId?: string,
  ) {
    const [item] = await this.db
      .insert(practiceQueue)
      .values({ userId, puzzleData, sourceGameId, techniqueId })
      .returning();
    return item;
  }

  async getQueue(userId: string) {
    return this.db
      .select()
      .from(practiceQueue)
      .where(
        and(
          eq(practiceQueue.userId, userId),
          eq(practiceQueue.status, 'pending'),
        ),
      );
  }

  async updateStatus(id: string, status: 'completed' | 'dismissed') {
    return this.db
      .update(practiceQueue)
      .set({ status })
      .where(eq(practiceQueue.id, id));
  }
}
