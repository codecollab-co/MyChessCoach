import * as admin from 'firebase-admin';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';

let app: admin.app.App | null = null;

export function getFirebaseAdmin(configService: ConfigService): admin.app.App {
  if (!app) {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    if (serviceAccountPath) {
      const absolutePath = path.resolve(process.cwd(), serviceAccountPath);
      const serviceAccount = JSON.parse(fs.readFileSync(absolutePath, 'utf-8'));
      app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: configService.get<string>('firebase.projectId'),
      });
    } else {
      app = admin.initializeApp({
        projectId: configService.get<string>('firebase.projectId'),
      });
    }
  }
  return app;
}
