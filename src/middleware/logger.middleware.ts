import { Request, Response, NextFunction } from 'express'

export const logger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const date = new Date()
  console.log(
    `${date.toLocaleString()} - METHOD: ${req.method} - URL: ${req.url} `
  )
  next()
}
