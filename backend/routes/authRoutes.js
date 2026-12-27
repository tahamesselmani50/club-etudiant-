import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, me, register } from '../controllers/authController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();
const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 25, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { message: 'Trop de tentatives. Réessayez dans quelques minutes.' },
});

router.post('/register', authLimit, register);
router.post('/login', authLimit, login);
router.get('/me', protect, me);

export default router;
