import { Module } from '@nestjs/common';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { GameGateway } from './gateways/game.gateway';
import { MatchmakingService } from './matchmaking.service';
import { ClockService } from './clock.service';
import { RatingModule } from '../rating/rating.module';

@Module({
  imports: [RatingModule],
  controllers: [GameController],
  providers: [GameService, GameGateway, MatchmakingService, ClockService],
  exports: [GameService],
})
export class GameModule {}
