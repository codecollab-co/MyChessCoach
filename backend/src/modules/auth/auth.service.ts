import { Injectable, Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { users } from '../../database/schema';

@Injectable()
export class AuthService {
  constructor(@Inject(DATABASE_CONNECTION) private db: any) {}

  async syncUser(firebaseUser: {
    uid: string;
    email?: string;
    name?: string;
    picture?: string;
  }) {
    const existing = await this.db
      .select()
      .from(users)
      .where(eq(users.googleId, firebaseUser.uid))
      .limit(1);

    if (existing.length > 0) {
      // Update profile if changed
      const [updated] = await this.db
        .update(users)
        .set({
          displayName: firebaseUser.name || existing[0].displayName,
          avatarUrl: firebaseUser.picture || existing[0].avatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existing[0].id))
        .returning();
      return updated;
    }

    const [newUser] = await this.db
      .insert(users)
      .values({
        googleId: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.name || 'Player',
        avatarUrl: firebaseUser.picture || '',
      })
      .returning();

    return newUser;
  }

  async getUserByFirebaseUid(uid: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.googleId, uid))
      .limit(1);
    return user || null;
  }
}
