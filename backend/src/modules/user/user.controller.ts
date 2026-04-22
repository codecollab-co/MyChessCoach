import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { AuthService } from '../auth/auth.service';

@Controller('api/users')
@UseGuards(FirebaseAuthGuard)
export class UserController {
  constructor(
    private userService: UserService,
    private authService: AuthService,
  ) {}

  @Get('me')
  async getProfile(@Req() req: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.userService.findById(user.id);
  }

  @Patch('me')
  async updateProfile(@Req() req: any, @Body() body: { displayName?: string }) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return this.userService.updateProfile(user.id, body);
  }
}
