import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { ratings } from '../../database/schema';

const Q = Math.log(10) / 400;

@Injectable()
export class RatingService {
  constructor(@Inject(DATABASE_CONNECTION) private db: any) {}

  async getOrCreateRating(
    userId: string,
    timeControl: 'bullet' | 'blitz' | 'rapid',
  ) {
    const [existing] = await this.db
      .select()
      .from(ratings)
      .where(
        and(eq(ratings.userId, userId), eq(ratings.timeControl, timeControl)),
      )
      .limit(1);

    if (existing) return existing;

    const [newRating] = await this.db
      .insert(ratings)
      .values({ userId, timeControl, rating: 800, rd: 350, gamesPlayed: 0 })
      .returning();
    return newRating;
  }

  async updateRatings(
    winnerId: string,
    loserId: string,
    timeControl: 'bullet' | 'blitz' | 'rapid',
    isDraw: boolean,
  ) {
    const winner = await this.getOrCreateRating(winnerId, timeControl);
    const loser = await this.getOrCreateRating(loserId, timeControl);

    const winnerResult = isDraw ? 0.5 : 1;
    const loserResult = isDraw ? 0.5 : 0;

    const newWinner = this.calculateNewRating(
      winner.rating,
      winner.rd,
      loser.rating,
      loser.rd,
      winnerResult,
    );
    const newLoser = this.calculateNewRating(
      loser.rating,
      loser.rd,
      winner.rating,
      winner.rd,
      loserResult,
    );

    await this.db
      .update(ratings)
      .set({
        rating: newWinner.rating,
        rd: newWinner.rd,
        gamesPlayed: winner.gamesPlayed + 1,
        updatedAt: new Date(),
      })
      .where(eq(ratings.id, winner.id));

    await this.db
      .update(ratings)
      .set({
        rating: newLoser.rating,
        rd: newLoser.rd,
        gamesPlayed: loser.gamesPlayed + 1,
        updatedAt: new Date(),
      })
      .where(eq(ratings.id, loser.id));

    return { winner: newWinner, loser: newLoser };
  }

  private calculateNewRating(
    r: number,
    rd: number,
    opponentR: number,
    opponentRd: number,
    score: number,
  ) {
    const g = this.gFunction(opponentRd);
    const e = this.eFunction(r, opponentR, opponentRd);
    const dSquared = 1 / (Q * Q * g * g * e * (1 - e));
    const newR = r + (Q / (1 / (rd * rd) + 1 / dSquared)) * g * (score - e);
    const newRd = Math.sqrt(1 / (1 / (rd * rd) + 1 / dSquared));

    return { rating: Math.round(newR), rd: Math.round(newRd * 100) / 100 };
  }

  private gFunction(rd: number): number {
    return 1 / Math.sqrt(1 + (3 * Q * Q * rd * rd) / (Math.PI * Math.PI));
  }

  private eFunction(r: number, opponentR: number, opponentRd: number): number {
    return (
      1 /
      (1 + Math.pow(10, (-this.gFunction(opponentRd) * (r - opponentR)) / 400))
    );
  }
}
