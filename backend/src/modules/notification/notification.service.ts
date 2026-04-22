import { Injectable, Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../../database/database.module';
import { notifications } from '../../database/schema';

@Injectable()
export class NotificationService {
  constructor(@Inject(DATABASE_CONNECTION) private db: any) {}

  async create(userId: string, type: string, data: any) {
    const [notification] = await this.db
      .insert(notifications)
      .values({ userId, type, data })
      .returning();
    return notification;
  }

  async getForUser(userId: string) {
    return this.db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId));
  }

  async markAsRead(id: string) {
    return this.db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id));
  }
}
