import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { requestContext } from './context/request-context';
import { RequestIdMiddleware } from './middleware/request-id.middleware';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggingInterceptor } from './interceptor/request-logging.interceptor';
import { PrismaService } from './database/prisma/prisma.service';
import { ErrorFilter } from './filters/error.filter';
import { ValidationService } from './utils/validation.service';
import { JwtModule } from '@nestjs/jwt';
import { WorkerPoolService } from './worker-pool/worker.service';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    WinstonModule.forRoot({
      level: process.env.NODE_ENV == 'production' ? 'info' : 'debug',
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            winston.format.printf((info) => {
              const ctx = requestContext.getStore();
              return JSON.stringify({
                timestamp: info.timestamp,
                level: info.level,
                message: info.message,
                context: info.context || null,
                requestId: ctx?.requestId || null,
              });
            }),
          ),
        }),
      ],
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: ErrorFilter,
    },
    PrismaService,
    ValidationService,
    WorkerPoolService,
  ],
  exports: [PrismaService, ValidationService, WorkerPoolService],
})
export class CommonModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
