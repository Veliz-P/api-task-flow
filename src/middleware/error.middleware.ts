import { Request, Response, NextFunction } from 'express'
import { AppError, HttpStatus } from '../errors/http.error'
import config from '../config/config'

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (config.nodeEnv === 'development') console.error(err.stack)

  res
    .status(
      err instanceof AppError ? err.status : HttpStatus.INTERNAL_SERVER_ERROR
    )
    .json({
      message: err.message || 'Internal Server Error',
    })
}
