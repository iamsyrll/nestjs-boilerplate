const cluster = require('cluster');
const os = require('os');
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppClusteringService {
  static clusterize(callback: Function): void {
    const numCPUs = os.cpus().length;
    if (cluster.isPrimary) {
      for (let i = 0; i < numCPUs; i++) {
        cluster.fork();
      }
      cluster.on('exit', (worker: any, code: number, signal: string) => {
        cluster.fork();
      });
      process.on('SIGTERM', () => {
        for (const id in cluster.workers) {
          cluster.workers[id]?.kill();
        }
        process.exit(0);
      });
    } else {
      callback();
    }
  }
}
