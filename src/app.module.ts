import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConversationModule } from './modules/conversation/conversation.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    // 1. Load Environment Variables globally
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 2. Import Database Module gracefully
    DatabaseModule,

    // 3. Import Application Modules
    UsersModule,
    ConversationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
