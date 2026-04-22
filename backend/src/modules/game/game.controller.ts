import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { GameService } from './game.service';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { AuthService } from '../auth/auth.service';

@Controller('api/games')
@UseGuards(FirebaseAuthGuard)
export class GameController {
  constructor(
    private gameService: GameService,
    private authService: AuthService,
  ) {}

  @Post()
  async createGame(@Req() req: any, @Body() body: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.gameService.createGame({
      whiteId: user.id,
      ...body,
    });
  }

  @Get()
  async getUserGames(@Req() req: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.gameService.getUserGames(user.id);
  }

  @Get(':id')
  getGame(@Param('id') id: string) {
    return this.gameService.getGame(id);
  }
}
