import './env';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { requireEnv } from './env';

async function bootstrap() {
  const frontendUrl = requireEnv('FRONTEND_URL');
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: frontendUrl,
  });

  await app.listen(process.env.PORT ?? 4000);
}
void bootstrap();
