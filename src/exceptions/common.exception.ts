import { HttpException, HttpStatus } from '@nestjs/common'
import { ERROR_CODE } from './code.exception'
import { ERROR_MESSAGE } from './message.exception'

export class CustomError extends HttpException {
  constructor({
    message,
    payload = {},
    errorCode,
    status = HttpStatus.BAD_REQUEST,
  }: {
    message: string
    payload?: any
    errorCode?: string
    status?: HttpStatus
  }) {
    super(
      {
        errorMessage: message,
        errorCode: errorCode,
        payload: payload,
      },
      status,
    )
  }
}

export class UnauthorizedError extends HttpException {
  constructor() {
    super(
      {
        errorMessage: ERROR_MESSAGE.UNAUTHORIZED_ERROR_MESSAGE,
        errorCode: ERROR_CODE.UNAUTHORIZED_ERROR_CODE,
        payload: {},
      },
      HttpStatus.UNAUTHORIZED,
    )
  }
}

export class TokenExpireError extends HttpException {
  constructor() {
    super(
      {
        errorMessage: ERROR_MESSAGE.TOKEN_EXPIRED_ERROR_MESSAGE,
        errorCode: ERROR_CODE.TOKEN_EXPIRED_ERROR_CODE,
        payload: {},
      },
      HttpStatus.UNAUTHORIZED,
    )
  }
}
