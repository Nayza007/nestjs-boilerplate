import { type ArgumentsHost, type ExceptionFilter, Catch, HttpException, HttpStatus, Logger } from '@nestjs/common'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library'

import { type Request, type Response } from 'express'
import { ERROR_CODE } from 'src/exceptions/code.exception'
import { ERROR_MESSAGE } from 'src/exceptions/message.exception'

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name)

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()

    let status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR
    let message = exception instanceof HttpException ? exception.getResponse() : 'Internal server error'

    if (typeof message === 'object' && message.hasOwnProperty('message')) {
      message = (message as any).message
    }

    const isRateLimited = status === 429

    if (isRateLimited) {
      return response.status(status).json({
        isError: true,
        errorMessage: ERROR_MESSAGE.TOO_MANY_REQUEST_ERROR_MESSAGE,
        errorCode: ERROR_CODE.TOO_MANY_REQUEST_ERROR_CODE,
      })
    }

    if (exception.message.includes('is not valid JSON')) {
      return response.status(400).json({
        isError: true,
        errorMessage: ERROR_MESSAGE.INVALID_JSON_ERROR_MESSAGE,
        errorCode: ERROR_CODE.INVALID_JSON_ERROR_CODE,
      })
    }

    if (exception.message.includes(`Expected double-quoted`)) {
      return response.status(400).json({
        isError: true,
        errorMessage: ERROR_MESSAGE.INVALID_JSON_ERROR_MESSAGE,
        errorCode: ERROR_CODE.INVALID_JSON_ERROR_CODE,
      })
    }

    if (exception.message.includes(`Expected ',' or '}'`)) {
      return response.status(400).json({
        isError: true,
        errorMessage: ERROR_MESSAGE.INVALID_JSON_ERROR_MESSAGE,
        errorCode: ERROR_CODE.INVALID_JSON_ERROR_CODE,
      })
    }

    if (exception instanceof PrismaClientKnownRequestError) {
      status = HttpStatus.BAD_REQUEST
      const error: PrismaClientKnownRequestError = exception

      if (error.code === 'P2003') {
        const failedField = error.meta?.field_name
        message = {
          isError: true,
          errorMessage: `Foreign key constraint failed on the field: ${failedField}`,
          errorCode: ERROR_CODE.PRISMA_ERROR_CODE,
        }
      }

      if (error.code === 'P2025') {
        message = {
          isError: true,
          errorMessage: error.meta?.cause ?? error.message,
          errorCode: ERROR_CODE.PRISMA_ERROR_CODE,
        }
      }

      if (error.code === 'P2002') {
        message = {
          isError: true,
          errorMessage: `Unique constraint failed on the fields: ${error.meta.target}`,
          errorCode: ERROR_CODE.PRISMA_ERROR_CODE,
        }
      }

      if (error.code === 'P2023') {
        message = {
          isError: true,
          errorMessage: `No ${error.meta.modelName} found`,
          errorCode: ERROR_CODE.PRISMA_ERROR_CODE,
        }
      }

      if (error.code === 'P2000') {
        message = {
          isError: true,
          errorMessage: `Column is too long.`,
          errorCode: ERROR_CODE.PRISMA_ERROR_CODE,
        }
      }
    }

    this.logger.error(
      `Request Method: ${request.method} ,Request url: ${request.url}, Execption occurred: ${exception},Error message: ${exception?.response?.errorMessage}`,
    )

    if (typeof message === 'object') {
      return response.status(status).json({
        isError: true,
        ...message,
      })
    }

    response.status(status).json({
      isError: true,
      errorMessage: message,
      errorCode: '',
    })
  }
}
