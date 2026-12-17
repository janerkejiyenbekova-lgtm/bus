import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { SeedModule } from './seed.module';
import { SeedService } from './seed.service';

/** Ishga tushirish: npm run seed  (bazadagi eski ma'lumotlar o'chiriladi) */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(SeedModule, {
    logger: ['log', 'warn', 'error'],
  });
  try {
    await app.get(SeedService).run();
  } finally {
    await app.close();
  }
}

bootstrap().catch((err) => {
  console.error('Seed muvaffaqiyatsiz:', err);
  process.exit(1);
});
