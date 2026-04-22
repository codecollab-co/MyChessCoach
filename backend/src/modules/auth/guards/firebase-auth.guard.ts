import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getFirebaseAdmin } from '../firebase-admin';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing authorization token');
    }

    const token = authHeader.split('Bearer ')[1];

    try {
      const firebaseApp = getFirebaseAdmin(this.configService);
      const decodedToken = await firebaseApp.auth().verifyIdToken(token);
      request.firebaseUser = decodedToken;

      // Attach the app user if it exists (populated by auth middleware or controller)
      if (request.appUser) {
        request.user = request.appUser;
      }

      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
