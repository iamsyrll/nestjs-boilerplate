import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class PrismaService
  extends PrismaClient<Prisma.PrismaClientOptions, string>
  implements OnModuleInit, OnModuleDestroy
{
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private logger: Logger) {
    super({
      log: [
        {
          emit: 'event',
          level: 'info',
        },
        {
          emit: 'event',
          level: 'query',
        },
        {
          emit: 'event',
          level: 'warn',
        },
        {
          emit: 'event',
          level: 'error',
        },
      ],
    });
  }

  onModuleInit() {
    this.logger.info({
      message: 'Prisma Connected',
      context: 'PrismaService.onModuleInit()',
    });

    this.$connect();

    this.$on('query', (e) => {
      this.logger.info(e);
    });

    this.$on('info', (e) => {
      this.logger.info(e);
    });

    this.$on('warn', (e) => {
      this.logger.warn(e);
    });

    this.$on('error', (e) => {
      this.logger.error(e);
    });
  }

  onModuleDestroy() {
    this.logger.info({
      message: 'Prisma Disconnected',
      context: 'PrismaService.onModuleDestroy',
    });
    this.$disconnect();
  }
}
