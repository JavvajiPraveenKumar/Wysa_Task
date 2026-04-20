import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get<string>('DB_HOST'),
                port: configService.get<number>('DB_PORT'),
                username: configService.get<string>('DB_USERNAME'),
                password: configService.get<string>('DB_PASSWORD'),
                database: configService.get<string>('DB_NAME'),

                // autoLoadEntities automatically tries to register any entity imported in feature modules
                autoLoadEntities: true,

                // synchronize automatically syncs schema with changes (development only!)
                synchronize: true,

                // logs all SQL queries to console
                logging: true,
            }),
        }),
    ],
})
export class DatabaseModule { }
