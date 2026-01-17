import config from '../config/config'
import jwt, { JwtPayload } from 'jsonwebtoken'
import crypto from 'crypto'

import { PublicUser } from '../services/service.user'

function generateToken(
  payload: object,
  secret: string,
  expiresIn: number
): string {
  let token = ''
  try {
    token = jwt.sign(payload, secret, {
      algorithm: 'HS256',
      expiresIn,
    })
  } catch (error) {
    console.error(error)
  }
  return token
}

const ACCESS_TOKEN_LIFETIME = 60 * 60 * 1000 // 1 hour
function generateAccessToken(payload: PublicUser): string {
  return generateToken(payload, config.accessTokenSecret, ACCESS_TOKEN_LIFETIME)
}

const REFRESH_TOKEN_LIFETIME = 30 * 24 * 60 * 60 * 1000 // 30 days
type RefreshTokenPayload = {
  userId: number | string
  sessionExpiresAt: number
}

function generateRefreshToken(
  payload: RefreshTokenPayload,
  expiresIn: number = REFRESH_TOKEN_LIFETIME
): string {
  return generateToken(payload, config.refreshTokenSecret, expiresIn)
}

function verifyToken(token: string, secret: string): string | JwtPayload {
  let payload: string | JwtPayload = ''
  try {
    payload = jwt.verify(token, secret)
  } catch (error) {
    console.error(error)
  }
  return payload
}

function verifyAccessToken(token: string): string | JwtPayload {
  return verifyToken(token, config.accessTokenSecret)
}

function verifyRefreshToken(token: string): string | JwtPayload {
  return verifyToken(token, config.refreshTokenSecret)
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  REFRESH_TOKEN_LIFETIME,
  ACCESS_TOKEN_LIFETIME,
}

export type { RefreshTokenPayload, PublicUser }
