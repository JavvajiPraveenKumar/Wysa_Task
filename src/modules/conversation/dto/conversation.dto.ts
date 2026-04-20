import { IsInt, IsNotEmpty } from 'class-validator';

export class StartModuleDto {
    @IsInt()
    @IsNotEmpty()
    userId: number;

    @IsInt()
    @IsNotEmpty()
    moduleId: number;
}

export class AnswerQuestionDto {
    @IsInt()
    @IsNotEmpty()
    userId: number;

    @IsInt()
    @IsNotEmpty()
    optionId: number;
}
