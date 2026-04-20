import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { ChatModule } from './chat-module.entity';
import { Option } from './option.entity';
import { UserState } from './user-state.entity';
import { ConversationHistory } from './conversation-history.entity';

@Entity('questions')
export class Question {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    module_id: number;

    @Column()
    text: string;

    @Column({ default: false })
    is_checkpoint: boolean;

    @CreateDateColumn()
    created_at: Date;

    @ManyToOne(() => ChatModule, (module) => module.questions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'module_id' })
    module: ChatModule;

    @OneToMany(() => Option, (option) => option.question)
    options: Option[];

    @OneToMany(() => UserState, (state) => state.question)
    userStates: UserState[];

    @OneToMany(() => ConversationHistory, (history) => history.question)
    history: ConversationHistory[];
}
