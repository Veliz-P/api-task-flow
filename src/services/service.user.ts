import { prisma } from '../config/db.prisma'
import { hashPassword } from '../utils/password'
import { InvalidDataError } from '../errors/http.error'
async function createUser(email: string, password: string): Promise<object> {
  if (
    email.length > 255 ||
    email.length < 10 ||
    password.length > 15 ||
    password.length < 5
  ) {
    throw new InvalidDataError(
      'Invalid data provided, please check email and password requirements'
    )
  }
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

export { createUser }
