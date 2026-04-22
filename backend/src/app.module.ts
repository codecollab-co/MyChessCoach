import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import configuration from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { GameModule } from './modules/game/game.module';
import { EngineModule } from './modules/engine/engine.module';
import { AnalysisModule } from './modules/analysis/analysis.module';
import { TrainingModule } from './modules/training/training.module';
import { RatingModule } from './modules/rating/rating.module';
import { SocialModule } from './modules/social/social.module';
import { NotificationModule } from './modules/notification/notification.module';
import { PuzzleModule } from './modules/puzzle/puzzle.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('redis.host'),
          port: configService.get<number>('redis.port'),
        },
      }),
    }),
    DatabaseModule,
    AuthModule,
    UserModule,
    GameModule,
    EngineModule,
    AnalysisModule,
    TrainingModule,
    RatingModule,
    SocialModule,
    NotificationModule,
    PuzzleModule,
  ],
})
export class AppModule {}
