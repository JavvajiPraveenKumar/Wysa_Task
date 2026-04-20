import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Question } from './question.entity';
import { ChatModule } from './chat-module.entity';

@Entity('options')
export class Option {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    question_id: number;

    @Column()
    text: string;

    @Column({ nullable: true })
    next_question_id: number;

    @Column({ nullable: true })
    next_module_id: number;

    @ManyToOne(() => Question, (question) => question.options, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'question_id' })
    question: Question;

    @ManyToOne(() => Question, { nullable: true })
    @JoinColumn({ name: 'next_question_id' })
    nextQuestion: Question;

    @ManyToOne(() => ChatModule, { nullable: true })
    @JoinColumn({ name: 'next_module_id' })
    nextModule: ChatModule;
}
