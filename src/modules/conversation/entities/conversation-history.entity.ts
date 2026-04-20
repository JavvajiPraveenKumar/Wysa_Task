import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ChatModule } from './chat-module.entity';
import { Question } from './question.entity';
import { Option } from './option.entity';

@Entity('conversation_history')
export class ConversationHistory {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    user_id: number;

    @Column()
    module_id: number;

    @Column()
    question_id: number;

    @Column()
    selected_option_id: number;

    @CreateDateColumn()
    created_at: Date;

    @ManyToOne(() => User, (user) => user.history, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => ChatModule, (module) => module.history)
    @JoinColumn({ name: 'module_id' })
    module: ChatModule;

    @ManyToOne(() => Question, (question) => question.history)
    @JoinColumn({ name: 'question_id' })
    question: Question;

    @ManyToOne(() => Option)
    @JoinColumn({ name: 'selected_option_id' })
    selectedOption: Option;
}
