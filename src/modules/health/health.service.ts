import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma/prisma.service';
import * as os from 'os';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { WorkerPoolService } from '../../common/worker-pool/worker.service';

@Injectable()
export class HealthService {
  private readonly startedAt = Date.now();

  constructor(
    private readonly prisma: PrismaService,
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private workerPool: WorkerPoolService,
  ) {}

  async checkAll() {
    this.logger.debug({
      message: `HealthService.checkAll()`,
      context: 'HealthService.checkAll',
    });

    const uptimeMs = Date.now() - this.startedAt;

    const uptime = {
      uptime: `${Math.floor(uptimeMs / 1000)}s`,
      startedAt: new Date(this.startedAt).toISOString(),
    };

    const system = {
      memory: {
        free: os.freemem(),
        total: os.totalmem(),
        freeMB: Math.round(os.freemem() / 1024 / 1024),
        totalMB: Math.round(os.totalmem() / 1024 / 1024),
      },
      cpuLoad: os.loadavg(),
      platform: os.platform(),
      arch: os.arch(),
    };

    const db = await this.checkDb();

    const version = {
      version: process.env.APP_VERSION ?? 'unknown',
      buildTimestamp: process.env.BUILD_TIMESTAMP ?? 'not set',
    };

    return {
      data: {
        uptime,
        system,
        db,
        version,
        worker: await this.workerPool.getPoolStats(),
      },
    };
  }

  private async checkDb() {
    this.logger.debug({
      message: `HealthService.checkDb()`,
      context: 'HealthService.checkDb',
    });

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'connected' };
    } catch (error) {
      this.logger.debug({
        message: `Database hasn't connect`,
        context: 'HealthService.checkDb',
      });

      return {
        status: 'error',
        error: error.message,
      };
    }
  }
}
