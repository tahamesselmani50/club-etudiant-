import { Router } from 'express';
import * as events from '../controllers/eventController.js';
import * as workshops from '../controllers/workshopController.js';
import * as reviews from '../controllers/reviewController.js';
import { adminOnly, protect } from '../middlewares/auth.js';

const router = Router();

router.route('/')
  .get(events.listEvents)
  .post(protect, adminOnly, events.createEvent);
router.get('/mine', protect, events.listMyEvents);
router.route('/:id')
  .get(events.getEvent)
  .put(protect, adminOnly, events.updateEvent)
  .delete(protect, adminOnly, events.archiveEvent);
router.get('/:id/participants', protect, adminOnly, events.listParticipants);
router.route('/:id/registration')
  .post(protect, events.joinEvent)
  .delete(protect, events.leaveEvent);
router.route('/:id/workshops')
  .get(workshops.listWorkshops)
  .post(protect, adminOnly, workshops.createWorkshop);
router.route('/:id/workshops/:itemId')
  .put(protect, adminOnly, workshops.updateWorkshop)
  .delete(protect, adminOnly, workshops.deleteWorkshop);
router.route('/:id/reviews')
  .get(reviews.listReviews)
  .post(protect, reviews.createReview);
router.route('/:id/reviews/:itemId')
  .put(protect, reviews.updateReview)
  .delete(protect, reviews.deleteReview);

export default router;
