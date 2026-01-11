import config from '../config/config'
import jwt, { JwtPayload } from 'jsonwebtoken'
import crypto from 'crypto'

function generateAccessToken(payload: object): string {
  let token = ''
  try {
    token = jwt.sign(payload, config.accessTokenSecret, {
      algorithm: 'HS256',
      expiresIn: '1h',
    })
  } catch (error) {
    console.error(error)
  }
  return token
}

const REFRESH_TOKEN_LIFETIME = 30 * 24 * 60 * 60 * 1000
type RefreshTokenPayload = {
  userId: number | string
  sessionExpiresAt: number
}

function generateRefreshToken(
  payload: RefreshTokenPayload,
  expiresIn: number = REFRESH_TOKEN_LIFETIME
): string {
  let token = ''
  try {
    token = jwt.sign(payload, config.refreshTokenSecret, {
      algorithm: 'HS256',
      expiresIn,
    })
  } catch (error) {
    console.error(error)
  }
  return token
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function verifyAccessToken(token: string): string | JwtPayload {
  let decoded: string | JwtPayload = ''
  try {
    decoded = jwt.verify(token, config.accessTokenSecret)
  } catch (error) {
    console.error(error)
  }
  return decoded
}

function verifyRefreshToken(token: string): string | JwtPayload {
  let decoded: string | JwtPayload = ''
  try {
    decoded = jwt.verify(token, config.refreshTokenSecret)
  } catch (error) {
    console.error(error)
  }
  return decoded
}
export {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  REFRESH_TOKEN_LIFETIME,
}

export type { RefreshTokenPayload }
