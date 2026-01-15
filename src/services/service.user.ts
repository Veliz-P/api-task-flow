import { prisma } from '../config/db.prisma'
import { hashPassword } from '../utils/password'
async function createUser(
  email: string,
  password: string
): Promise<object | void> {
  if (
    email.length > 255 ||
    email.length < 10 ||
    password.length > 15 ||
    password.length < 5
  ) {
    throw new Error('Invalid data')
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
