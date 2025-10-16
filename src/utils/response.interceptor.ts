import { Injectable, type CallHandler, type ExecutionContext, type NestInterceptor } from '@nestjs/common'
import { Reflector } from '@nestjs/core'

import { type Observable } from 'rxjs'
import { map } from 'rxjs/operators'
import { PREVENT_INTERCEPTOR } from 'src/decorator/prevent-interceptor.decorator'

export interface Response<T> {
  // success: boolean
  // code: number
  payload: T
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const preventInterceptor = this.reflector.getAllAndOverride<boolean>(PREVENT_INTERCEPTOR, [
      context.getHandler(),
      context.getClass(),
    ])

    if (preventInterceptor) {
      return next.handle()
    }

    return next.handle().pipe(map((payload) => ({ isError: false, errorMessage: '', payload })))
  }
}
