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

interface TokenBody {
  accessToken: string
  refreshToken: string
  user: object
}

interface AuthError {
  message: string
}

async function loginUser(
  email: string,
  rawPassword: string
): Promise<TokenBody | AuthError | void> {
  try {
    if (!email.trim() || !rawPassword.trim())
      return { message: 'Some data fields are missing' }
    const user = await prisma.user.findFirst({
      where: {
        email: email,
      },
    })
    if (!user) return { message: 'User not found' }
    const isValid = await verifyPassword(rawPassword, user.passwordHash)
    if (!isValid) return { message: 'Invalid password' }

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
  } catch (error) {
    console.error(error)
  }
}

async function verifyAuthToken(accessToken: string): Promise<boolean> {
  let isValidToken = false
  try {
    const decoded = verifyAccessToken(accessToken)
    isValidToken = typeof decoded === 'object' && 'id' in decoded
  } catch (error) {
    console.error(error)
  }
  return isValidToken
}

async function refreshAuthToken(
  refreshToken: string
): Promise<TokenBody | AuthError | void> {
  const decoded = verifyRefreshToken(refreshToken)
  console.log(decoded)
  if (
    typeof decoded !== 'object' ||
    !('userId' in decoded) ||
    !('sessionExpiresAt' in decoded)
  )
    return { message: 'Invalid token' }

  if (Date.now() > decoded.sessionExpiresAt) return { message: 'Token expired' }

  const dbHashRefreshToken = await prisma.authRefreshToken.findFirst({
    where: {
      userId: decoded.id,
      isExpired: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
  if (!dbHashRefreshToken) return { message: 'Invalid token' }
  let hashRefreshToken = await hashToken(refreshToken)
  if (hashRefreshToken !== dbHashRefreshToken.tokenHash)
    return { message: 'Invalid token' }
  const user = await prisma.user.findFirst({
    where: {
      id: decoded.id,
    },
  })
  if (!user) return { message: 'User not found' }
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
  const refreshPayload: RefreshTokenPayload = {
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

export { loginUser, verifyAuthToken, refreshAuthToken }
