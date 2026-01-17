import { Request, Response } from 'express'
import { UserService } from '../services/service.user'
import { AuthService } from '../services/service.auth'
import { HttpStatus, UnauthorizedError } from '../errors/http.error'

async function register(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body
  const user = await UserService.createUser(email, password)
  res.status(HttpStatus.CREATED).json(user)
}

async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body
  const credentials = await AuthService.loginUser(email, password)
  if (credentials && 'accessToken' in credentials) {
    res.status(HttpStatus.OK).json(credentials)
  }
}

async function verify(req: Request, res: Response): Promise<void> {
  const { accessToken } = req.body
  const isValid = await AuthService.verifyAuthToken(accessToken)
  if (!isValid) throw new UnauthorizedError()
  res.status(HttpStatus.OK).json({ message: 'Token is valid' })
}

async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body
  const results = await AuthService.refreshAuthToken(refreshToken)
  if (results && 'accessToken' in results && 'refreshToken' in results) {
    res.status(HttpStatus.OK).json(results)
  }
}

export { register, login, verify, refresh }
