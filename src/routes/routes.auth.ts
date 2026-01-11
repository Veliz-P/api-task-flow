import { Router } from 'express'
import {
  register,
  login,
  verify,
  refresh,
} from '../controllers/controller.auth'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.post('/verify', verify)
router.post('/refresh', refresh)

export { router as authRouter }
