import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('sync')
  @UseGuards(FirebaseAuthGuard)
  async syncUser(@Req() req: any) {
    const firebaseUser = req.firebaseUser;
    return this.authService.syncUser({
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.name,
      picture: firebaseUser.picture,
    });
  }

  @Get('me')
  @UseGuards(FirebaseAuthGuard)
  async getProfile(@Req() req: any) {
    const user = await this.authService.getUserByFirebaseUid(
      req.firebaseUser.uid,
    );
    return user;
  }
}
