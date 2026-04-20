import { Controller, Post, Get, Body, Param, ParseIntPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { StartModuleDto, AnswerQuestionDto } from './dto/conversation.dto';

@Controller('conversation')
export class ConversationController {
    constructor(private readonly conversationService: ConversationService) { }

    @Post('start')
    @HttpCode(HttpStatus.OK)
    startModule(@Body() dto: StartModuleDto) {
        return this.conversationService.startModule(dto);
    }

    @Get('current/:userId')
    getCurrentQuestion(@Param('userId', ParseIntPipe) userId: number) {
        return this.conversationService.getCurrentQuestion(userId);
    }

    @Post('answer')
    @HttpCode(HttpStatus.OK)
    answerQuestion(@Body() dto: AnswerQuestionDto) {
        return this.conversationService.answerQuestion(dto);
    }

    @Get('question/:questionId/:userId')
    deepLinkHandling(
        @Param('questionId', ParseIntPipe) questionId: number,
        @Param('userId', ParseIntPipe) userId: number,
    ) {
        return this.conversationService.getQuestionViaDeepLink(userId, questionId);
    }

    @Post('back/:userId')
    @HttpCode(HttpStatus.OK)
    goBack(@Param('userId', ParseIntPipe) userId: number) {
        return this.conversationService.goBack(userId);
    }
}
