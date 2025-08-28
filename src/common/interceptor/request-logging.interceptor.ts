import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Observable, tap } from 'rxjs';
import { Logger } from 'winston';
import { requestContext } from '../context/request-context';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(@Inject(WINSTON_MODULE_PROVIDER) private logger: Logger) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();

    const { method, url, params, query, body, file } = req;
    const start = Date.now();
    const requestId = requestContext.getStore()?.requestId || null;

    this.logger.info({
      message: `Incoming Request | ${method} ${url} | params=${JSON.stringify(params)} | query=${JSON.stringify(query)} | body=${JSON.stringify(this.maskSensitive(body))} | file: ${JSON.stringify(this.maskSensitive(file))}`,
      context: LoggingInterceptor.name,
    });

    return next.handle().pipe(
      tap((data) => {
        const duration = Date.now() - start;

        res.set({
          'x-duration-execution': `${duration}ms`,
        });

        this.logger.info({
          message: `Outgoing Response | ${method} ${url} | status=${res.statusCode} | duration=${duration}ms | response=${JSON.stringify(
            this.maskSensitive(data),
          )}`,
          context: LoggingInterceptor.name,
        });
      }),
    );
  }

  maskSensitive(obj: any) {
    if (!obj || typeof obj !== 'object') return obj;
    const copy = { ...obj };
    for (const key of Object.keys(copy)) {
      if (['password', 'token', 'apiKey'].includes(key)) {
        copy[key] = '***';
      } else if (typeof copy[key] === 'object') {
        copy[key] = this.maskSensitive(copy[key]);
      }
    }
    return copy;
  }
}
