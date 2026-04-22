import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { PuzzleService } from './puzzle.service';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { AuthService } from '../auth/auth.service';

@Controller('api/puzzles')
@UseGuards(FirebaseAuthGuard)
export class PuzzleController {
  constructor(
    private puzzleService: PuzzleService,
    private authService: AuthService,
  ) {}

  @Get('queue')
  async getQueue(@Req() req: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.puzzleService.getQueue(user.id);
  }

  @Post('queue')
  async addToQueue(@Req() req: any, @Body() body: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.puzzleService.addToQueue(
      user.id,
      body.puzzleData,
      body.sourceGameId,
      body.techniqueId,
    );
  }

  @Post(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: 'completed' | 'dismissed' },
  ) {
    return this.puzzleService.updateStatus(id, body.status);
  }
}
