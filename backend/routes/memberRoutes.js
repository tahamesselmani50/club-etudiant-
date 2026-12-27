import { Router } from 'express';
import * as members from '../controllers/memberController.js';
import { adminOnly, protect } from '../middlewares/auth.js';

const router = Router();

router.use(protect);
router.put('/me', members.updateProfile);
router.use(adminOnly);
router.get('/', members.listMembers);
router.route('/:id')
  .put(members.updateMember)
  .delete(members.deactivateMember);

export default router;
