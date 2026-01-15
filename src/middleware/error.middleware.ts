import { Request, Response, NextFunction } from 'express'
import { ApiError } from '../services/service.task'

export interface AppError extends Error {
  status?: number
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error(err.stack)
  res.status(err instanceof ApiError ? 400 : 500).json({
    message: err.message || 'Internal Server Error',
  })
}
