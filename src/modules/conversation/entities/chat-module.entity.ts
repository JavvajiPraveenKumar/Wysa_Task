import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Question } from './question.entity';
import { UserState } from './user-state.entity';
import { ConversationHistory } from './conversation-history.entity';

@Entity('chat_modules')
export class ChatModule {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column({ nullable: true })
    description: string;

    @CreateDateColumn()
    created_at: Date;

    @OneToMany(() => Question, (question) => question.module)
    questions: Question[];

    @OneToMany(() => UserState, (state) => state.module)
    userStates: UserState[];

    @OneToMany(() => ConversationHistory, (history) => history.module)
    history: ConversationHistory[];
}
