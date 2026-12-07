import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { RequestTimeInterceptor } from './common/interceptors/request-time.interceptor.js';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js';
import { TasksModule } from './tasks/tasks.module.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { UsersModule } from './users/users.module.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ObserveModule.forRoot({ enabled: Boolean(process.env.OBSERVE_APP_KEY && process.env.OBSERVE_APP_SECRET), appKey: process.env.OBSERVE_APP_KEY ?? '', appSecret: process.env.OBSERVE_APP_SECRET ?? '', serviceId: 'task-manager-api' }), ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]), UsersModule, AuthModule, TasksModule, UploadsModule],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_FILTER, useClass: AllExceptionsFilter }, { provide: APP_INTERCEPTOR, useClass: RequestTimeInterceptor }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) { consumer.apply(RequestIdMiddleware).forRoutes('*'); }
}

