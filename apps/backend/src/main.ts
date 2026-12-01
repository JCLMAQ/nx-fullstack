import 'reflect-metadata';
import 'dotenv/config';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { HealthController } from '@workspace/backend-core';
import { UsersModule } from '@workspace/backend-users';
import { DatabaseModule } from '@workspace/database';

@Module({
  imports: [UsersModule.register(DatabaseModule)],
  controllers: [HealthController],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(Number(process.env['API_PORT'] ?? 3000), process.env['HOST'] ?? '127.0.0.1');
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
