import { Request, Response } from 'express'
import { createUser } from '../services/service.user'
import {
  loginUser,
  verifyAuthToken,
  refreshAuthToken,
} from '../services/service.auth'

async function register(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body
  if (!email || !password) {
    res.status(400).json({ message: 'Some data fields are missing' })
    return
  }
  const user = await createUser(email, password)
  res.status(201).json(user)
}

async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body
  if (!email || !password) {
    res.status(400).json({ message: 'Some data fields are missing' })
    return
  }
  const results = await loginUser(email, password)

  if (results && 'message' in results) {
    res.status(400).json(results.message)
  } else if (results && 'accessToken' in results) {
    res.status(200).json(results)
  }
}

async function verify(req: Request, res: Response): Promise<void> {
  const { accessToken } = req.body
  if (!accessToken.trim()) {
    res.status(400).json({ message: 'No access token provided' })
    return
  }
  const isValid = await verifyAuthToken(accessToken)

  if (isValid) {
    res.status(200).json({ message: 'Token is valid' })
  } else {
    res.status(400).json({ message: 'Invalid token' })
  }
}

async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body
  if (!refreshToken.trim()) {
    res.status(400).json({ message: 'No refresh token provided' })
    return
  }
  const results = await refreshAuthToken(refreshToken)
  if (results && 'message' in results) {
    res.status(400).json(results.message)
  } else if (results && 'accessToken' in results && 'refreshToken' in results) {
    res.status(200).json(results)
  }
}

export { register, login, verify, refresh }
