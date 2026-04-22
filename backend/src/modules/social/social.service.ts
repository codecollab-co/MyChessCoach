import { Injectable, Inject } from '@nestjs/common';
import { eq, or, and } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { friendships, users } from '../../database/schema';

@Injectable()
export class SocialService {
  constructor(@Inject(DATABASE_CONNECTION) private db: any) {}

  async sendFriendRequest(userId: string, friendId: string) {
    const [request] = await this.db
      .insert(friendships)
      .values({ userId, friendId })
      .returning();
    return request;
  }

  async getFriends(userId: string) {
    return this.db
      .select()
      .from(friendships)
      .where(
        and(
          or(eq(friendships.userId, userId), eq(friendships.friendId, userId)),
          eq(friendships.status, 'accepted'),
        ),
      );
  }

  async acceptFriendRequest(requestId: string) {
    const [updated] = await this.db
      .update(friendships)
      .set({ status: 'accepted' })
      .where(eq(friendships.id, requestId))
      .returning();
    return updated;
  }
}
