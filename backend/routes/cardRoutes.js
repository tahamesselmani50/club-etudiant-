import { Router } from 'express';
import * as cards from '../controllers/cardController.js';
import { adminOnly, protect } from '../middlewares/auth.js';

const router = Router();

router.use(protect);
router.get('/mine', cards.myCard);
router.use(adminOnly);
router.route('/').get(cards.listCards).post(cards.createCard);
router.route('/:id').put(cards.updateCard).delete(cards.deleteCard);

export default router;
