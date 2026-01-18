import { Router } from 'express'
import {
  register,
  login,
  verify,
  refresh,
} from '../controllers/controller.auth'
import { authRateLimiter } from '../middleware/limiters.middleware'

const router = Router()

router.post('/register', authRateLimiter, register)
router.post('/login', authRateLimiter, login)
router.post('/verify', verify)
router.post('/refresh', refresh)

export { router as authRouter }
