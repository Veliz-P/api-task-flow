import { Request, Response, NextFunction } from 'express'
import { MethodNotAllowedError } from '../errors/http.error'

export type HttpMethod = 'get' | 'post' | 'patch' | 'delete' | 'put'

export const allowMethods =
  (allowedMethods: HttpMethod[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const method = req.method.toLocaleLowerCase() as HttpMethod
    if (!allowedMethods.includes(method)) {
      throw new MethodNotAllowedError()
    }
    next()
  }
