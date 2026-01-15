import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt'

export function authHandler(req: Request, res: Response, next: NextFunction) {
  const authorization: string = req.headers.authorization?.trim() || ''
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  const accessToken = authorization.split('Bearer ', 2)[1]
  const payload = verifyAccessToken(accessToken)
  if (!payload) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  // TODO: set user header to req
  next()
}
