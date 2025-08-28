import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { SwaggerAuthMiddleware } from './common/middleware/swaggerAuth.middleware';
import { AppClusteringService } from './app-clustering.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);
  app.useLogger(logger);

  app.use('/docs', new SwaggerAuthMiddleware().use);
  const config = new DocumentBuilder()
    .addBearerAuth()
    .setTitle('Convert Gratis')
    .setDescription('Convert Gratis API Catalog')
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, documentFactory, {
    jsonDocumentUrl: 'swagger/json',
  });

  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.enableShutdownHooks();
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  await app.listen(process.env.APP_PORT ?? 3000);
}
if (
  process.env.NODE_ENV === 'production' ||
  process.env.ENABLE_CLUSTERING === 'true'
) {
  AppClusteringService.clusterize(bootstrap);
} else {
  bootstrap();
}
