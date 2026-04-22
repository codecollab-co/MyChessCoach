import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ConfigService } from '@nestjs/config';
import { Chess } from 'chess.js';
import { GameService } from '../game.service';
import { AuthService } from '../../auth/auth.service';
import { MatchmakingService } from '../matchmaking.service';
import { ClockService } from '../clock.service';
import { RatingService } from '../../rating/rating.service';
import { getFirebaseAdmin } from '../../auth/firebase-admin';

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:3000',
    credentials: true,
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  // Map userId -> socketId for direct messaging
  private userSockets = new Map<string, string>();
  // Map gameId -> Chess instance for validation
  private activeGames = new Map<string, Chess>();

  constructor(
    private gameService: GameService,
    private authService: AuthService,
    private matchmakingService: MatchmakingService,
    private clockService: ClockService,
    private ratingService: RatingService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token;
      if (!token) {
        client.disconnect();
        return;
      }
      const firebaseApp = getFirebaseAdmin(this.configService);
      const decodedToken = await firebaseApp.auth().verifyIdToken(token);
      const user = await this.authService.getUserByFirebaseUid(
        decodedToken.uid,
      );
      if (!user) {
        client.disconnect();
        return;
      }
      (client as any).user = user;
      this.userSockets.set(user.id, client.id);
      console.log(`Connected: ${client.id} (${user.displayName})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const user = (client as any).user;
    if (user) {
      this.userSockets.delete(user.id);
      this.matchmakingService.leaveQueue(user.id);
    }
    console.log(`Disconnected: ${client.id}`);
  }

  @SubscribeMessage('matchmaking:join')
  async handleMatchmakingJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { timeControl: 'bullet' | 'blitz' | 'rapid' },
  ) {
    const user = (client as any).user;
    if (!user) return;

    const result = await this.matchmakingService.joinQueue(
      user.id,
      data.timeControl,
    );

    if (result) {
      // Match found! Notify both players
      const whiteSocketId = this.userSockets.get(result.whiteId);
      const blackSocketId = this.userSockets.get(result.blackId);

      const gameData = {
        gameId: result.gameId,
        whiteId: result.whiteId,
        blackId: result.blackId,
        timeControl: result.timeControl,
        whiteTimeMs: result.whiteTimeMs,
        blackTimeMs: result.blackTimeMs,
        increment: result.increment,
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      };

      // Initialize chess and clock
      this.activeGames.set(result.gameId, new Chess());
      this.clockService.startClock(
        result.gameId,
        result.whiteTimeMs,
        result.blackTimeMs,
        result.increment,
      );

      // Start timeout checker
      this.startTimeoutChecker(result.gameId);

      if (whiteSocketId) {
        const whiteSocket = this.server.sockets.sockets.get(whiteSocketId);
        if (whiteSocket) {
          whiteSocket.join(`game:${result.gameId}`);
          whiteSocket.emit('matchmaking:found', {
            ...gameData,
            color: 'white',
          });
        }
      }
      if (blackSocketId) {
        const blackSocket = this.server.sockets.sockets.get(blackSocketId);
        if (blackSocket) {
          blackSocket.join(`game:${result.gameId}`);
          blackSocket.emit('matchmaking:found', {
            ...gameData,
            color: 'black',
          });
        }
      }
    } else {
      client.emit('matchmaking:waiting', { timeControl: data.timeControl });
    }
  }

  @SubscribeMessage('matchmaking:leave')
  async handleMatchmakingLeave(@ConnectedSocket() client: Socket) {
    const user = (client as any).user;
    if (user) await this.matchmakingService.leaveQueue(user.id);
  }

  @SubscribeMessage('game:join')
  handleJoinGame(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameId: string },
  ) {
    client.join(`game:${data.gameId}`);
    return { event: 'game:joined', data: { gameId: data.gameId } };
  }

  @SubscribeMessage('game:move')
  async handleMove(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { gameId: string; from: string; to: string; promotion?: string },
  ) {
    const user = (client as any).user;
    if (!user) return;

    const game = await this.gameService.getGame(data.gameId);
    if (!game || game.gameStatus !== 'active') return;

    // Verify it's this player's turn
    const chess =
      this.activeGames.get(data.gameId) ||
      new Chess(game.startingFen || undefined);
    const isWhite = game.whiteId === user.id;
    const isBlack = game.blackId === user.id;
    if (!isWhite && !isBlack) return;
    if (
      (chess.turn() === 'w' && !isWhite) ||
      (chess.turn() === 'b' && !isBlack)
    )
      return;

    // Validate and make move
    try {
      const move = chess.move({
        from: data.from,
        to: data.to,
        promotion: data.promotion || 'q',
      });
      if (!move) return;

      this.activeGames.set(data.gameId, chess);

      // Switch clock
      const clockTime = this.clockService.switchClock(data.gameId);

      // Persist move
      const moves = game.moves ? [...game.moves, move.san] : [move.san];
      await this.gameService.updateGame(data.gameId, {
        moves,
        pgn: chess.pgn(),
        whiteTimeMs: clockTime?.whiteMs,
        blackTimeMs: clockTime?.blackMs,
      });

      // Broadcast to room
      this.server.to(`game:${data.gameId}`).emit('game:move', {
        move: move.san,
        from: data.from,
        to: data.to,
        fen: chess.fen(),
        whiteTimeMs: clockTime?.whiteMs || 0,
        blackTimeMs: clockTime?.blackMs || 0,
      });

      // Check for game over
      if (chess.isGameOver()) {
        let result: '1-0' | '0-1' | '1/2-1/2' | '*' = '*';
        let reason = '';
        if (chess.isCheckmate()) {
          result = chess.turn() === 'w' ? '0-1' : '1-0';
          reason = 'checkmate';
        } else if (chess.isDraw()) {
          result = '1/2-1/2';
          reason = chess.isStalemate()
            ? 'stalemate'
            : chess.isThreefoldRepetition()
              ? 'repetition'
              : 'draw';
        }

        await this.endGame(data.gameId, result, reason, game);
      }
    } catch {
      client.emit('game:error', { message: 'Invalid move' });
    }
  }

  @SubscribeMessage('game:resign')
  async handleResign(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameId: string },
  ) {
    const user = (client as any).user;
    if (!user) return;

    const game = await this.gameService.getGame(data.gameId);
    if (!game || game.gameStatus !== 'active') return;

    const isWhite = game.whiteId === user.id;
    const result = isWhite ? '0-1' : '1-0';

    await this.endGame(data.gameId, result, 'resignation', game);
  }

  @SubscribeMessage('game:drawOffer')
  async handleDrawOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameId: string },
  ) {
    const user = (client as any).user;
    if (!user) return;
    // Forward draw offer to opponent
    client
      .to(`game:${data.gameId}`)
      .emit('game:drawOffered', { from: user.id });
  }

  @SubscribeMessage('game:drawAccept')
  async handleDrawAccept(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameId: string },
  ) {
    const game = await this.gameService.getGame(data.gameId);
    if (!game || game.gameStatus !== 'active') return;
    await this.endGame(data.gameId, '1/2-1/2', 'agreement', game);
  }

  @SubscribeMessage('game:invite')
  async handleInvite(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { timeControl: 'bullet' | 'blitz' | 'rapid' },
  ) {
    const user = (client as any).user;
    if (!user) return;

    const config = {
      bullet: { timeMs: 60000, inc: 0 },
      blitz: { timeMs: 300000, inc: 3 },
      rapid: { timeMs: 900000, inc: 10 },
    };
    const tc = config[data.timeControl];

    const game = await this.gameService.createGame({
      whiteId: user.id,
      timeControl: data.timeControl,
      gameType: 'pvp',
      whiteTimeMs: tc.timeMs,
      blackTimeMs: tc.timeMs,
      increment: tc.inc,
    });

    client.join(`game:${game.id}`);
    client.emit('game:inviteCreated', {
      gameId: game.id,
      timeControl: data.timeControl,
    });
  }

  @SubscribeMessage('game:acceptInvite')
  async handleAcceptInvite(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { gameId: string },
  ) {
    const user = (client as any).user;
    if (!user) return;

    const game = await this.gameService.getGame(data.gameId);
    if (!game || game.gameStatus !== 'waiting') return;
    if (game.whiteId === user.id) return; // Can't accept own invite

    // Set black player and activate game
    await this.gameService.updateGame(data.gameId, {
      blackId: user.id,
      gameStatus: 'active',
    });

    // Initialize chess and clock
    this.activeGames.set(data.gameId, new Chess());
    this.clockService.startClock(
      data.gameId,
      game.whiteTimeMs || 300000,
      game.blackTimeMs || 300000,
      game.increment || 0,
    );
    this.startTimeoutChecker(data.gameId);

    client.join(`game:${data.gameId}`);

    const gameData = {
      gameId: data.gameId,
      whiteId: game.whiteId,
      blackId: user.id,
      timeControl: game.timeControl,
      whiteTimeMs: game.whiteTimeMs || 300000,
      blackTimeMs: game.blackTimeMs || 300000,
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    };

    // Notify both players
    this.server.to(`game:${data.gameId}`).emit('game:started', gameData);
  }

  private async endGame(
    gameId: string,
    result: '1-0' | '0-1' | '1/2-1/2' | '*',
    reason: string,
    game: any,
  ) {
    this.clockService.stopClock(gameId);
    this.activeGames.delete(gameId);

    await this.gameService.updateGame(gameId, {
      result,
      gameStatus: 'completed',
      endedAt: new Date(),
    });

    // Update ratings for PvP games
    if (game.gameType === 'pvp' && game.blackId) {
      const isDraw = result === '1/2-1/2';
      const winnerId = result === '1-0' ? game.whiteId : game.blackId;
      const loserId = result === '1-0' ? game.blackId : game.whiteId;
      if (!isDraw) {
        await this.ratingService.updateRatings(
          winnerId,
          loserId,
          game.timeControl,
          false,
        );
      } else {
        await this.ratingService.updateRatings(
          game.whiteId,
          game.blackId,
          game.timeControl,
          true,
        );
      }
    }

    this.server.to(`game:${gameId}`).emit('game:over', { result, reason });
  }

  private startTimeoutChecker(gameId: string) {
    const interval = setInterval(async () => {
      const timedOut = this.clockService.checkTimeout(gameId);
      if (timedOut) {
        clearInterval(interval);
        const game = await this.gameService.getGame(gameId);
        if (game && game.gameStatus === 'active') {
          const result = timedOut === 'white' ? '0-1' : '1-0';
          await this.endGame(gameId, result, 'timeout', game);
        }
      }
      // Also clean up if game no longer active
      const game = await this.gameService.getGame(gameId);
      if (!game || game.gameStatus !== 'active') {
        clearInterval(interval);
      }
    }, 1000);
  }
}
