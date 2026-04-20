import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { UserState } from './entities/user-state.entity';
import { ConversationHistory } from './entities/conversation-history.entity';
import { Question } from './entities/question.entity';
import { Option } from './entities/option.entity';
import { ChatModule } from './entities/chat-module.entity';
import { StartModuleDto, AnswerQuestionDto } from './dto/conversation.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ConversationService {
    constructor(
        @InjectRepository(User)
        private userRepo: Repository<User>,
        @InjectRepository(UserState)
        private userStateRepo: Repository<UserState>,
        @InjectRepository(ConversationHistory)
        private historyRepo: Repository<ConversationHistory>,
        @InjectRepository(Question)
        private questionRepo: Repository<Question>,
        @InjectRepository(Option)
        private optionRepo: Repository<Option>,
        @InjectRepository(ChatModule)
        private moduleRepo: Repository<ChatModule>,
        private dataSource: DataSource,
    ) { }

    private readonly logger = new Logger(ConversationService.name);

    /**
     * Helper: Get the first question of a module.
     * Assuming the first question is the one with the lowest ID.
     */
    async getFirstQuestion(moduleId: number): Promise<Question> {
        const question = await this.questionRepo.findOne({
            where: { module_id: moduleId },
            order: { id: 'ASC' }, // Taking the earliest created question
        });
        if (!question) throw new NotFoundException('Module has no questions.');
        return question;
    }

    /**
     * 1. Start Module
     */
    async startModule(dto: StartModuleDto) {
        const { userId, moduleId } = dto;

        this.logger.log(`User ${userId} requested to start module ${moduleId}`);

        // Validate user exists to explicitly throw 404 instead of letting DB crash with 500
        const userExists = await this.userRepo.findOne({ where: { id: userId } });
        if (!userExists) {
            this.logger.warn(`User ${userId} not found`);
            throw new NotFoundException('User not found');
        }

        // Validate module exists
        const moduleExists = await this.moduleRepo.findOne({ where: { id: moduleId } });
        if (!moduleExists) {
            this.logger.warn(`Module ${moduleId} not found`);
            throw new NotFoundException('Module not found');
        }

        // Validate first question exists and logic isn't broken
        const firstQuestion = await this.getFirstQuestion(moduleId);
        const optionsCount = await this.optionRepo.count({ where: { question_id: firstQuestion.id } });
        if (optionsCount === 0) {
            this.logger.error(`First question ${firstQuestion.id} of module ${moduleId} has no options defined.`);
            throw new BadRequestException('The selected module is essentially broken as its first question lacks choice options.');
        }

        // 1. Concurrency safety: We use a TypeORM transaction with Serializable isolation level,
        // or effectively a managed queryRunner up-sert to prevent race conditions during state creation
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Find existing user state using locking to prevent simultaneous modifications
            let userState = await queryRunner.manager.findOne(UserState, {
                where: { user_id: userId },
                lock: { mode: 'pessimistic_write' }
            });

            if (userState) {
                userState.current_module_id = moduleId;
                userState.current_question_id = firstQuestion.id;
                await queryRunner.manager.save(userState);
                this.logger.log(`Updated user_state for user ${userId}`);
            } else {
                userState = queryRunner.manager.create(UserState, {
                    user_id: userId,
                    current_module_id: moduleId,
                    current_question_id: firstQuestion.id,
                });
                await queryRunner.manager.save(userState);
                this.logger.log(`Created new user_state for user ${userId}`);
            }

            await queryRunner.commitTransaction();
            return { message: 'Module started successfully', state: userState };
        } catch (error) {
            this.logger.error(`Failed to start module for user ${userId}`, error.stack);
            await queryRunner.rollbackTransaction();
            throw new BadRequestException('Failed to initialize conversation module. Please try again.');
        } finally {
            await queryRunner.release();
        }
    }

    /**
     * 2. Get Current Question
     */
    async getCurrentQuestion(userId: number) {
        const userState = await this.userStateRepo.findOne({ where: { user_id: userId } });
        if (!userState) throw new NotFoundException('No active conversation state for this user.');

        // Load question relations (options)
        const question = await this.questionRepo.findOne({
            where: { id: userState.current_question_id },
            relations: ['options'],
        });

        if (!question) throw new NotFoundException('Current question not found.');
        return question;
    }

    /**
     * 3. Answer Question
     */
    async answerQuestion(dto: AnswerQuestionDto) {
        const { userId, optionId } = dto;

        // Fetch user state
        const userState = await this.userStateRepo.findOne({ where: { user_id: userId } });
        if (!userState) throw new BadRequestException('User state not found. Start a module first.');

        // Fetch current question
        const currentQuestion = await this.questionRepo.findOne({ where: { id: userState.current_question_id } });
        if (!currentQuestion) throw new NotFoundException('Broken state: Current question no longer exists.');

        // Validate option exists and check if it belongs to current question
        const option = await this.optionRepo.findOne({ where: { id: optionId, question_id: currentQuestion.id } });
        if (!option) {
            throw new BadRequestException('Invalid option: Option does not exist or does not belong to the current question.');
        }

        // 4. Checkpoint Handling Logic:
        // If current question is a checkpoint, we could flag history or resolve prior cleanup.
        // For simplicity, we acknowledge it and just proceed to save history normally as requested.
        if (currentQuestion.is_checkpoint) {
            console.log(`[Checkpoint Reached] Question ID: ${currentQuestion.id}`);
            // Potential logic: Disconnect previous answers of the same module if you need to "seal" it.
        }

        // Save history
        const historyEntry = this.historyRepo.create({
            user_id: userId,
            module_id: userState.current_module_id,
            question_id: currentQuestion.id,
            selected_option_id: optionId,
        });
        await this.historyRepo.save(historyEntry);

        // Determine Next Step
        if (option.next_question_id) {
            // Move to next question in same module
            userState.current_question_id = option.next_question_id;
        } else if (option.next_module_id) {
            // Switch Module
            const nextFirstQuestion = await this.getFirstQuestion(option.next_module_id);
            userState.current_module_id = option.next_module_id;
            userState.current_question_id = nextFirstQuestion.id;
        } else {
            // End of conversational path (no next question/module)
            // State could be handled differently here, but we will leave it as is.
            return { message: 'End of conversation path reached.', finished: true };
        }

        await this.userStateRepo.save(userState);

        // Return the newly active question
        return this.getCurrentQuestion(userId);
    }

    /**
     * 5. Deep Link Handling
     */
    async getQuestionViaDeepLink(userId: number, questionId: number) {
        // For deep links, verify if the user should land here based on state
        // Real validation might verify if the module is accessible. Here, we see if it aligns with their state.
        const userState = await this.userStateRepo.findOne({ where: { user_id: userId } });
        if (!userState) throw new NotFoundException('No active user state.');

        if (userState.current_question_id === questionId) {
            // It matches, valid link! Return it normally.
            return await this.questionRepo.findOne({ where: { id: questionId }, relations: ['options'] });
        }

        // Otherwise, gently bounce them to their *actual* active question
        return await this.questionRepo.findOne({ where: { id: userState.current_question_id }, relations: ['options'] });
    }

    /**
     * 7. Go Back
     */
    async goBack(userId: number) {
        const userState = await this.userStateRepo.findOne({ where: { user_id: userId } });
        if (!userState) throw new NotFoundException('User state not found.');

        // Fetch the very last entry in this user's conversation history
        const lastHistory = await this.historyRepo.findOne({
            where: { user_id: userId },
            order: { created_at: 'DESC' },
        });

        if (!lastHistory) throw new BadRequestException('No history to go back to.');

        // Revert user state to where they were at the time of that history entry (the question they answered)
        userState.current_module_id = lastHistory.module_id;
        userState.current_question_id = lastHistory.question_id;
        await this.userStateRepo.save(userState);

        // Delete the last history record so they can essentially "re-answer" it.
        await this.historyRepo.delete(lastHistory.id);

        return this.getCurrentQuestion(userId);
    }
}
