import { prisma } from '../config/db.prisma'
import { verifyPassword } from '../utils/password'

import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  RefreshTokenPayload,
  REFRESH_TOKEN_LIFETIME,
} from '../utils/jwt'
import {
  UnauthorizedError,
  InvalidDataError,
  NotFoundError,
} from '../errors/http.error'

import { UserService } from './service.user'
import { User } from '../generated/prisma/client'

interface TokenBody {
  accessToken: string
  refreshToken: string
  user: object
}

class AuthService {
  constructor() {}

  public static async loginUser(
    email: string,
    rawPassword: string
  ): Promise<TokenBody> {
    if (!email || !rawPassword)
      throw new InvalidDataError(
        'Required fields not provided, these are: email, password'
      )
    const user = (await UserService.getUserByEmail(email, false)) as User
    if (!user) throw new NotFoundError('User not found')
    const isValid = await verifyPassword(rawPassword, user.passwordHash)
    if (!isValid) throw new UnauthorizedError()

    const accessPayload = {
      id: user.id,
      email: user.email,
      joinedAt: user.joinedAt,
      isDeleted: user.isDeleted,
    }
    const refreshPayload: RefreshTokenPayload = {
      userId: user.id,
      sessionExpiresAt: Date.now() + REFRESH_TOKEN_LIFETIME,
    }

    const accessToken = generateAccessToken(accessPayload)
    const refreshToken = generateRefreshToken(refreshPayload)
    const hashRefreshToken = await hashToken(refreshToken)

    await prisma.authRefreshToken.updateMany({
      where: {
        userId: user.id,
        isExpired: false,
      },
      data: {
        isExpired: true,
      },
    })

    await prisma.authRefreshToken.create({
      data: {
        tokenHash: hashRefreshToken,
        userId: user.id,
      },
    })
    return { accessToken, refreshToken, user: accessPayload }
  }

  public static async verifyAuthToken(accessToken: string): Promise<boolean> {
    if (!accessToken) throw new InvalidDataError('Access token is required')
    let isValidToken = false
    const decoded = verifyAccessToken(accessToken)
    isValidToken = typeof decoded === 'object' && 'id' in decoded
    return isValidToken
  }

  public static async refreshAuthToken(
    refreshToken: string
  ): Promise<TokenBody> {
    if (!refreshToken) throw new InvalidDataError('Refresh token is required')
    const decoded = verifyRefreshToken(refreshToken)
    if (
      typeof decoded !== 'object' ||
      !('userId' in decoded) ||
      !('sessionExpiresAt' in decoded)
    )
      throw new InvalidDataError('Invalid token')

    if (Date.now() > decoded.sessionExpiresAt)
      throw new InvalidDataError('Token expired')

    const dbHashRefreshToken = await prisma.authRefreshToken.findFirst({
      where: {
        userId: decoded.id,
        isExpired: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
    if (!dbHashRefreshToken) throw new NotFoundError('Token not found')

    let hashRefreshToken = await hashToken(refreshToken)
    if (hashRefreshToken !== dbHashRefreshToken.tokenHash)
      throw new InvalidDataError('Invalid token')
    const user = await UserService.getUserById(decoded.id)
    if (!user) throw new NotFoundError('User not found')

    const accessPayload = {
      id: user.id,
      email: user.email,
      joinedAt: user.joinedAt,
      isDeleted: user.isDeleted,
    }

    const newAccessToken = generateAccessToken(accessPayload)
    await prisma.authRefreshToken.updateMany({
      where: {
        userId: user.id,
        isExpired: false,
      },
      data: {
        isExpired: true,
      },
    })
    const refreshPayload = {
      userId: user.id,
      sessionExpiresAt:
        decoded.sessionExpiresAt || Date.now() + REFRESH_TOKEN_LIFETIME,
    }
    const newRefreshAuthToken = generateRefreshToken(
      refreshPayload,
      decoded.sessionExpiresAt
    )
    hashRefreshToken = await hashToken(newRefreshAuthToken)
    await prisma.authRefreshToken.create({
      data: {
        tokenHash: hashRefreshToken,
        userId: user.id,
      },
    })

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshAuthToken,
      user: accessPayload,
    }
  }
}

export { AuthService }
