import { Controller, Post, Get, Param, UseGuards, Req } from '@nestjs/common';
import { SocialService } from './social.service';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { AuthService } from '../auth/auth.service';

@Controller('api/social')
@UseGuards(FirebaseAuthGuard)
export class SocialController {
  constructor(
    private socialService: SocialService,
    private authService: AuthService,
  ) {}

  @Get('friends')
  async getFriends(@Req() req: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.socialService.getFriends(user.id);
  }

  @Post('friend-request/:friendId')
  async sendFriendRequest(
    @Req() req: any,
    @Param('friendId') friendId: string,
  ) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.socialService.sendFriendRequest(user.id, friendId);
  }

  @Post('friend-request/:id/accept')
  acceptFriendRequest(@Param('id') id: string) {
    return this.socialService.acceptFriendRequest(id);
  }
}
