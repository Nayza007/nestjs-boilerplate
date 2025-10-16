import { SetMetadata } from '@nestjs/common'

export const PREVENT_INTERCEPTOR = 'preventInterceptor'
export const PreventInterceptor = () => SetMetadata(PREVENT_INTERCEPTOR, true)
