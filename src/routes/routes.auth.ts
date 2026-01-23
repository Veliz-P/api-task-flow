import { Router } from 'express'
import {
  register,
  login,
  verify,
  refresh,
} from '../controllers/controller.auth'
import { authRateLimiter } from '../middleware/limiters.middleware'
import { allowMethods, HttpMethod } from '../middleware/method.middleware'
const availableMethods: HttpMethod[] = ['post']

const router = Router()
router.use(allowMethods(availableMethods))

router.post('/register', authRateLimiter, register)
router.post('/login', authRateLimiter, login)
router.post('/verify', verify)
router.post('/refresh', refresh)

export { router as authRouter }
