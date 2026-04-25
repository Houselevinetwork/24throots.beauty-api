import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: [
      'http://localhost:6000',
      'http://localhost:6100',
      'http://localhost:6200',
      'https://24throots.com',
      'https://admin.24throots.com',
    ],
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.setGlobalPrefix('api');
  const port = process.env.PORT || 6000;
  await app.listen(port);
  console.log(`24th Roots API running on http://localhost:${port}/api`);
}
bootstrap();