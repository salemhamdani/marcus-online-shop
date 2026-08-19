import './env';
import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SeedModule } from './seeders/seed.module';
import { getPostgresConnectionOptions } from './database/typeorm.config';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      ...getPostgresConnectionOptions(),
      autoLoadEntities: true,
      retryAttempts: 5,
      retryDelay: 1000,
      migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
    }),
    AuthModule,
    SeedModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
