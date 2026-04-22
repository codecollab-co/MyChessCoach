import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { TrainingService } from './training.service';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { AuthService } from '../auth/auth.service';

@Controller('api/training')
export class TrainingController {
  constructor(
    private trainingService: TrainingService,
    private authService: AuthService,
  ) {}

  @Get('techniques')
  getAllTechniques() {
    return this.trainingService.getAllTechniques();
  }

  @Get('techniques/:id')
  getTechnique(@Param('id') id: string) {
    return this.trainingService.getTechnique(id);
  }

  @Get('progress')
  @UseGuards(FirebaseAuthGuard)
  async getProgress(@Req() req: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.trainingService.getProgress(user.id);
  }

  @Post('progress')
  @UseGuards(FirebaseAuthGuard)
  async updateProgress(
    @Req() req: any,
    @Body() body: { techniqueId: string; score: number },
  ) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.trainingService.updateProgress(
      user.id,
      body.techniqueId,
      body.score,
    );
  }
}
