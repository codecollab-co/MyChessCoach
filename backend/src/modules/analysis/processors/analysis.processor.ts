import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { Job } from 'bullmq';
import { Chess } from 'chess.js';
import { DATABASE_CONNECTION } from '../../../database/database.module';
import { gameAnalysis, games } from '../../../database/schema';
import { EngineService } from '../../engine/engine.service';
import { eq } from 'drizzle-orm';

@Processor('analysis')
export class AnalysisProcessor extends WorkerHost {
  constructor(
    @Inject(DATABASE_CONNECTION) private db: any,
    private engineService: EngineService,
  ) {
    super();
  }

  async process(job: Job<{ gameId: string; depth: number }>) {
    const { gameId, depth } = job.data;

    const [game] = await this.db
      .select()
      .from(games)
      .where(eq(games.id, gameId))
      .limit(1);

    if (!game) throw new Error(`Game ${gameId} not found`);

    const chess = new Chess();
    if (game.pgn) chess.loadPgn(game.pgn);

    const history = chess.history({ verbose: true });
    const moveAnalyses: Array<{
      moveNumber: number;
      move: string;
      evaluation: number;
      bestMove: string;
      accuracy: number;
      classification: string;
    }> = [];
    const replayChess = new Chess(game.startingFen || undefined);

    for (let i = 0; i < history.length; i++) {
      const fen = replayChess.fen();
      const analysis = await this.engineService.analyze(fen, depth);

      moveAnalyses.push({
        moveNumber: Math.floor(i / 2) + 1,
        move: history[i].san,
        evaluation: analysis.evaluation,
        bestMove: analysis.bestMove,
        accuracy: this.calculateAccuracy(
          history[i].lan,
          analysis.bestMove,
          analysis.evaluation,
        ),
        classification: this.classifyMove(
          history[i].lan,
          analysis.bestMove,
          analysis.evaluation,
        ),
      });

      replayChess.move(history[i].san);
      await job.updateProgress(Math.round(((i + 1) / history.length) * 100));
    }

    const whiteAccuracy = this.averageAccuracy(
      moveAnalyses.filter((_, i) => i % 2 === 0),
    );
    const blackAccuracy = this.averageAccuracy(
      moveAnalyses.filter((_, i) => i % 2 === 1),
    );

    const keyMoments = this.findKeyMoments(moveAnalyses);

    await this.db.insert(gameAnalysis).values({
      gameId,
      engineDepth: depth,
      accuracyWhite: whiteAccuracy,
      accuracyBlack: blackAccuracy,
      keyMoments,
      fullAnalysis: moveAnalyses,
    });

    return { whiteAccuracy, blackAccuracy, keyMoments };
  }

  private calculateAccuracy(
    playedMove: string,
    bestMove: string,
    evaluation: number,
  ): number {
    if (playedMove === bestMove) return 100;
    return Math.max(0, 100 - Math.abs(evaluation) * 10);
  }

  private classifyMove(
    playedMove: string,
    bestMove: string,
    evaluation: number,
  ): string {
    if (playedMove === bestMove) return 'best';
    const diff = Math.abs(evaluation);
    if (diff < 0.2) return 'great';
    if (diff < 0.5) return 'good';
    if (diff < 1.0) return 'inaccuracy';
    if (diff < 2.0) return 'mistake';
    return 'blunder';
  }

  private averageAccuracy(moves: { accuracy: number }[]): number {
    if (moves.length === 0) return 0;
    return moves.reduce((sum, m) => sum + m.accuracy, 0) / moves.length;
  }

  private findKeyMoments(
    moves: {
      moveNumber: number;
      move: string;
      classification: string;
      bestMove: string;
    }[],
  ) {
    return moves
      .filter((m) =>
        ['blunder', 'mistake', 'brilliant', 'great'].includes(m.classification),
      )
      .slice(0, 5)
      .map((m) => ({
        moveNumber: m.moveNumber,
        type: ['blunder', 'mistake'].includes(m.classification)
          ? 'worst'
          : 'best',
        description: `Move ${m.moveNumber}: ${m.move} was a ${m.classification}`,
        suggestedMove: m.bestMove,
        actualMove: m.move,
      }));
  }
}
