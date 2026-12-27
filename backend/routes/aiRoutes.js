import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { suggest } from '../controllers/aiController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();
const aiLimit = rateLimit({
  windowMs: 60_000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false,
  keyGenerator: (req) => String(req.member._id),
  message: { message: 'Réessayez dans une minute.' },
});

router.post('/suggest', protect, aiLimit, suggest);

export default router;
