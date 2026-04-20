import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConversationController } from './conversation.controller';
import { ConversationService } from './conversation.service';

import { UserState } from './entities/user-state.entity';
import { ConversationHistory } from './entities/conversation-history.entity';
import { Question } from './entities/question.entity';
import { Option } from './entities/option.entity';
import { ChatModule } from './entities/chat-module.entity';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserState,
            ConversationHistory,
            Question,
            Option,
            ChatModule,
        ]),
        UsersModule,
    ],
    controllers: [ConversationController],
    providers: [ConversationService],
})
export class ConversationModule { }
