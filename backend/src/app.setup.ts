import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Prefix, CORS, validatsiya va Swagger — main.ts va e2e testlar uchun umumiy */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');

  const origins = String(config.get('CORS_ORIGIN', 'http://localhost:5173'))
    .split(',')
    .map((o) => o.trim());
  app.enableCors({ origin: origins });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swagger = new DocumentBuilder()
    .setTitle('Bus Navigator API')
    .setDescription(
      'Avtobus ostanovkalari, yo\'nalishlari va jonli kelish vaqtlari (ETA). ' +
        'Koordinatalar: lat (kenglik), lng (uzunlik).',
    )
    .setVersion('1.0.0')
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger), {
    jsonDocumentUrl: 'api/docs-json',
  });
}
