import bcrypt from 'bcrypt'

async function hashPassword(
  string: string,
  saltRounds: number = 10
): Promise<string> {
  return await bcrypt.hash(string.trim(), saltRounds)
}

async function verifyPassword(string: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(string.trim(), hash)
}

export { hashPassword, verifyPassword }
