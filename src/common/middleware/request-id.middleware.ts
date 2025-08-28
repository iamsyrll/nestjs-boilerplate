import { Injectable, NestMiddleware } from '@nestjs/common';
import { requestContext } from './../context/request-context';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    const requestId = req.headers['x-request-id'] || null;
    res.set({
      'x-request-id': requestId,
    });
    requestContext.run({ requestId }, () => {
      next();
    });
  }
}
