import { prisma } from '../config/db.prisma'
import { hashPassword } from '../utils/password'
import { InvalidDataError, ConflictError } from '../errors/http.error'
import { User } from '../generated/prisma/client'

export type PublicUser = Omit<User, 'passwordHash'>

class UserService {
  constructor() {}

  public static async createUser(
    email: string,
    password: string
  ): Promise<PublicUser> {
    if (
      !email ||
      !password ||
      email.trim().length > 255 ||
      email.trim().length < 10 ||
      password.trim().length > 15 ||
      password.trim().length < 5
    ) {
      throw new InvalidDataError(
        'Invalid data provided, please check email and password requirements'
      )
    }

    const userExists = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    })
    if (userExists)
      throw new ConflictError('User with this email already exists')

    const passHashed = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: passHashed,
      },
      omit: {
        passwordHash: true,
      },
    })

    return user
  }

  public static async getUserById(id: number): Promise<PublicUser | null> {
    if (id <= 0) throw new InvalidDataError('Invalid ID')
    return await prisma.user.findFirst({
      where: { id, isDeleted: false },
      omit: {
        passwordHash: true,
      },
    })
  }

  public static async getUserByEmail(
    email: string,
    omitPassword = true
  ): Promise<User | PublicUser | null> {
    if (!email || email.trim().length > 255)
      throw new InvalidDataError('Invalid email')
    return await prisma.user.findFirst({
      where: {
        email,
        isDeleted: false,
      },
      omit: {
        passwordHash: omitPassword,
      },
    })
  }
}

export { UserService }
