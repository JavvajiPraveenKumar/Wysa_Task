import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ChatModule } from './chat-module.entity';
import { Question } from './question.entity';

@Entity('user_state')
export class UserState {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    user_id: number;

    @Column()
    current_module_id: number;

    @Column()
    current_question_id: number;

    @UpdateDateColumn()
    updated_at: Date;

    @ManyToOne(() => User, (user) => user.states, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => ChatModule, (module) => module.userStates)
    @JoinColumn({ name: 'current_module_id' })
    module: ChatModule;

    @ManyToOne(() => Question, (question) => question.userStates)
    @JoinColumn({ name: 'current_question_id' })
    question: Question;
}
