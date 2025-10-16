import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { type Request } from 'express'

import { ConfigService } from 'src/config/config.service'
import { exception } from 'src/exceptions'

interface JwtPayload {
  adminUserId: number
  roleId?: number
}

declare module 'express' {
  interface Request {
    user?: JwtPayload
  }
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest()
    const token = this.extractTokenFromHeader(request)

    if (!token) {
      throw new exception.common.UnauthorizedError()
    }

    let payload: any

    try {
      payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get('JWT_SECRET'),
      })
    } catch (err: any) {
      if (err?.message === 'invalid signature') {
        throw new exception.common.UnauthorizedError()
      }
      throw new exception.common.TokenExpireError()
    }

    request['user'] = { ...payload }

    return true
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? []
    return type === 'Bearer' ? token : undefined
  }
}
