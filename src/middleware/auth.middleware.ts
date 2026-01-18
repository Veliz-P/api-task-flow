import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt'
import { UnauthorizedError, InvalidDataError } from '../errors/http.error'

export interface ApiRequest extends Request {
  user?: number
}

export function authHandler(
  req: ApiRequest,
  res: Response,
  next: NextFunction
) {
  const authorization: string = req.headers.authorization?.trim() || ''
  if (!authorization || !authorization.startsWith('Bearer ')) {
    throw new InvalidDataError('Invalid auth header')
  }

  const accessToken = authorization.split('Bearer ', 2)[1]
  const payload = verifyAccessToken(accessToken)
  if (!payload || typeof payload !== 'object' || !('id' in payload)) {
    throw new UnauthorizedError()
  }
  // TODO: set user header to req
  req.user = payload.id
  next()
}
