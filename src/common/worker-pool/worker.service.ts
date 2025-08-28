import {
  Injectable,
  OnModuleDestroy,
  Inject,
  OnModuleInit,
} from '@nestjs/common';
import { Piscina } from 'piscina';
import * as os from 'os';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class WorkerPoolService implements OnModuleInit, OnModuleDestroy {
  private piscina: Piscina;
  private cpuCount: number = os.cpus().length;

  constructor(@Inject(WINSTON_MODULE_PROVIDER) private logger: Logger) {}

  async onModuleInit(): Promise<void> {
    this.piscina = new Piscina({
      minThreads: 2,
      maxThreads: Math.max(2, this.cpuCount - 1),
      maxQueue: 50,
      idleTimeout: 60000,
      trackUnmanagedFds: true,
      recordTiming: true,
    });

    this.piscina.on('drain', () => {
      this.logger.info({
        message: 'Worker pool drained - all tasks processed',
        context: 'WorkerPoolService.onModuleInit',
      });
    });

    this.piscina.on('needsDrain', () => {
      this.logger.warn({
        message: 'Worker pool needs drain - queue is getting full',
        context: 'WorkerPoolService.onModuleInit',
      });
    });

    this.logger.info({
      message: `Worker pool initialized with ${this.piscina.options.maxThreads} max threads`,
      context: 'WorkerPoolService.onModuleInit',
    });
  }

  async runTask<T = any, R = any>(
    workerFilePath: string,
    workerPayload: T,
    transferList?: any[],
  ): Promise<R> {
    try {
      this.logger.debug({
        message: `Executing task: ${workerFilePath}`,
        context: `WorkerPoolService.runTask`,
      });

      const result = await this.piscina.run(workerPayload, {
        filename: workerFilePath,
        transferList,
      });

      return result;
    } catch (error) {
      this.logger.error({
        message: `Worker task failed: ${error.message}, ${error.stack}`,
        context: `WorkerPoolService.runTask`,
      });
      throw error;
    }
  }

  async getPoolStats(): Promise<any> {
    const stats = {
      threads: this.piscina.threads.length,
      queueSize: this.piscina.queueSize,
      completed: this.piscina.completed,
      duration: this.piscina.duration,
      options: {
        minThreads: this.piscina.options.minThreads,
        maxThreads: this.piscina.options.maxThreads,
        maxQueue: this.piscina.options.maxQueue,
        idleTimeout: this.piscina.options.idleTimeout,
      },
    };

    if (this.piscina.options.recordTiming && this.piscina.histogram) {
      try {
        stats['timing'] = {
          runTime: this.piscina.histogram.runTime,
          waitTime: this.piscina.histogram.waitTime,
        };
      } catch (error) {
        this.logger.error({
          message: `Histogram not available yet`,
          context: `WorkerPoolService.getPoolStats`,
        });
      }
    }

    return stats;
  }

  async onModuleDestroy(): Promise<void> {
    this.logger.error({
      message: `Shutting down worker pool...`,
      context: `WorkerPoolService.onModuleDestroy`,
    });

    try {
      await this.piscina.destroy();
      this.logger.error({
        message: `Worker pool destroyed successfully`,
        context: `WorkerPoolService.onModuleDestroy`,
      });
    } catch (error) {
      this.logger.error({
        message: `Error destroying worker pool: ${error}`,
        context: `WorkerPoolService.onModuleDestroy`,
      });
    }
  }
}
