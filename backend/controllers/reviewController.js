import Review from '../models/Review.js';
import { httpError, integer, objectId, text } from '../utils/http.js';
import { findEvent } from './eventController.js';

function fields(body = {}) {
  return {
    rating: integer(body.rating, 'La note', 1, 5),
    comment: text(body.comment, 'Le commentaire', 1, 600),
  };
}

export async function listReviews(req, res) {
  const event = await findEvent(req.params.id);
  res.json(await Review.find({ event: event._id }).sort({ createdAt: -1 }).populate('member', 'name'));
}

export async function createReview(req, res) {
  const event = await findEvent(req.params.id);
  if (event.startsAt > new Date() || !event.participants.includes(req.member._id)) {
    throw httpError(403, 'Seuls les inscrits peuvent publier un avis après le début de l’événement.');
  }
  const review = await Review.create({ ...fields(req.body ?? {}), event: event._id, member: req.member._id });
  res.status(201).json(await review.populate('member', 'name'));
}

async function findReview(req) {
  const event = await findEvent(req.params.id);
  const review = await Review.findOne({ _id: objectId(req.params.itemId), event: event._id });
  if (!review) throw httpError(404, 'Avis introuvable.');
  return review;
}

export async function updateReview(req, res) {
  const review = await findReview(req);
  if (!review.member.equals(req.member._id)) throw httpError(403, 'Seul l’auteur peut modifier cet avis.');
  review.set(fields(req.body ?? {}));
  await review.save();
  res.json(await review.populate('member', 'name'));
}

export async function deleteReview(req, res) {
  const review = await findReview(req);
  if (!review.member.equals(req.member._id) && req.member.role !== 'admin') {
    throw httpError(403, 'Vous ne pouvez pas retirer cet avis.');
  }
  await review.deleteOne();
  res.status(204).end();
}
