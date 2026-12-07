import { Injectable, Logger, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { finalize, Observable } from 'rxjs';
@Injectable()
export class RequestTimeInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestTimeInterceptor.name);
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const started = Date.now();
    return next.handle().pipe(finalize(() => this.logger.log(`Request completed in ${Date.now() - started}ms`)));
  }
}
