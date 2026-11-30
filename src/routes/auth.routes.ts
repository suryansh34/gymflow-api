import { Router } from 'express'
import { register, login, refreshToken, getMe} from '../controllers/auth.controller.js'
import { authenticate } from '../middlewares/auth.middleware'

const router = Router();

// public routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);

// Protected route (requires valid JWT token)

router.get('/me', authenticate, getMe);

export default router;