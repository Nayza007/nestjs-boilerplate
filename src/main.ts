import { BadRequestException, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

import * as cookieParser from 'cookie-parser'

import { type NestExpressApplication } from '@nestjs/platform-express'

import type { NextFunction, Request, Response } from 'express'
import helmet from 'helmet'

import { ConfigService } from '@nestjs/config'
import { AppModule } from './app.module'
import { ERROR_CODE } from './exceptions/code.exception'
import { ERROR_MESSAGE } from './exceptions/message.exception'
import { AllExceptionsFilter } from './utils/all-exception.filter'

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)

  app.enableShutdownHooks()

  app.set('trust proxy', true) //INFO: Use load balancer

  const env = process.env.NODE_ENV

  if (env === 'uat' || env === 'production') {
    app.use(
      helmet({
        contentSecurityPolicy: false,
        hsts: {
          maxAge: 60 * 60 * 24 * 365,
          includeSubDomains: true,
          preload: true,
        },
      }),
    )

    app.use((req: Request, res: Response, next: NextFunction) => {
      if (!req.secure && req.protocol !== 'https') {
        return res.status(400).json({
          isError: true,
          errorMessage: ERROR_MESSAGE.HTTPS_REQUIRE_ERROR_MESSAGE,
          errorCode: ERROR_CODE.HTTPS_REQUIRE_ERROR_CODE,
        })
      }
      next()
    })
  }

  const configService = app.get(ConfigService)

  const corsOrigin = configService
    .get('cors')
    ?.split(',')
    .map((origin: string) => origin.trim())

  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  })

  app.use(cookieParser()) //INFO: Use cookie

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      exceptionFactory(errors) {
        return new BadRequestException({
          isError: true,
          errorMessage: `Invalid parameter: ${errors[0].property}`,
          errorCode: 'E046',
          payload: {},
        })
      },
    }),
  )

  app.useGlobalFilters(new AllExceptionsFilter())

  const port = configService.get('port')

  await app.listen(port)
}

bootstrap()
