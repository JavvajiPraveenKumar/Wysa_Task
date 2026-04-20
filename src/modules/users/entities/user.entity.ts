import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { UserState } from '../../conversation/entities/user-state.entity';
import { ConversationHistory } from '../../conversation/entities/conversation-history.entity';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: false })
    name: string;

    @CreateDateColumn()
    created_at: Date;

    @OneToMany(() => UserState, (state) => state.user)
    states: UserState[];

    @OneToMany(() => ConversationHistory, (history) => history.user)
    history: ConversationHistory[];
}
