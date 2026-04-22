import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { matchmakingQueue } from '../../database/schema';
import { GameService } from './game.service';
import { RatingService } from '../rating/rating.service';

const TIME_CONTROL_CONFIG = {
  bullet: { timeMs: 60_000, increment: 0 },
  blitz: { timeMs: 300_000, increment: 3 },
  rapid: { timeMs: 900_000, increment: 10 },
} as const;

@Injectable()
export class MatchmakingService {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
    private gameService: GameService,
    private ratingService: RatingService,
  ) {}

  async joinQueue(userId: string, timeControl: 'bullet' | 'blitz' | 'rapid') {
    const rating = await this.ratingService.getOrCreateRating(
      userId,
      timeControl,
    );

    // Remove any existing entry for this user
    await this.db
      .delete(matchmakingQueue)
      .where(eq(matchmakingQueue.userId, userId));

    // Add to queue
    await this.db.insert(matchmakingQueue).values({
      userId,
      timeControl,
      rating: rating.rating,
    });

    // Try to find a match
    return this.tryPair(userId, timeControl, rating.rating);
  }

  async tryPair(
    userId: string,
    timeControl: 'bullet' | 'blitz' | 'rapid',
    userRating: number,
  ) {
    // Find closest rated opponent in queue (not self)
    const candidates = await this.db
      .select()
      .from(matchmakingQueue)
      .where(and(eq(matchmakingQueue.timeControl, timeControl)));

    const opponent = candidates
      .filter((c: any) => c.userId !== userId)
      .sort(
        (a: any, b: any) =>
          Math.abs(a.rating - userRating) - Math.abs(b.rating - userRating),
      )[0];

    if (!opponent) return null;

    // Remove both from queue
    await this.db
      .delete(matchmakingQueue)
      .where(eq(matchmakingQueue.userId, userId));
    await this.db
      .delete(matchmakingQueue)
      .where(eq(matchmakingQueue.userId, opponent.userId));

    // Create game
    const config = TIME_CONTROL_CONFIG[timeControl];
    const game = await this.gameService.createGame({
      whiteId: userId,
      blackId: opponent.userId,
      timeControl,
      gameType: 'pvp',
      whiteTimeMs: config.timeMs,
      blackTimeMs: config.timeMs,
      increment: config.increment,
    });

    // Update game status to active
    await this.gameService.updateGame(game.id, { gameStatus: 'active' });

    return {
      gameId: game.id,
      whiteId: userId,
      blackId: opponent.userId,
      timeControl,
      whiteTimeMs: config.timeMs,
      blackTimeMs: config.timeMs,
      increment: config.increment,
    };
  }

  async leaveQueue(userId: string) {
    await this.db
      .delete(matchmakingQueue)
      .where(eq(matchmakingQueue.userId, userId));
  }
}
