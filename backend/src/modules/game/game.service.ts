import { Injectable, Inject } from '@nestjs/common';
import { eq, or, desc } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { games } from '../../database/schema';

@Injectable()
export class GameService {
  constructor(@Inject(DATABASE_CONNECTION) private db: any) {}

  async createGame(data: {
    whiteId: string;
    blackId?: string;
    timeControl: 'bullet' | 'blitz' | 'rapid';
    gameType: 'pvp' | 'pvc' | 'training';
    startingFen?: string;
    whiteTimeMs?: number;
    blackTimeMs?: number;
    increment?: number;
  }) {
    const [game] = await this.db.insert(games).values(data).returning();
    return game;
  }

  async getGame(id: string) {
    const [game] = await this.db
      .select()
      .from(games)
      .where(eq(games.id, id))
      .limit(1);
    return game;
  }

  async updateGame(id: string, data: Partial<typeof games.$inferInsert>) {
    const [updated] = await this.db
      .update(games)
      .set(data)
      .where(eq(games.id, id))
      .returning();
    return updated;
  }

  async getUserGames(userId: string, limit = 10) {
    return this.db
      .select()
      .from(games)
      .where(or(eq(games.whiteId, userId), eq(games.blackId, userId)))
      .orderBy(desc(games.startedAt))
      .limit(limit);
  }

  async completeGame(gameId: string, result: '1-0' | '0-1' | '1/2-1/2' | '*') {
    const [updated] = await this.db
      .update(games)
      .set({
        result,
        gameStatus: 'completed' as const,
        endedAt: new Date(),
      })
      .where(eq(games.id, gameId))
      .returning();
    return updated;
  }
}
