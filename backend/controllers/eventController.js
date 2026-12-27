import Event from '../models/Event.js';
import { httpError, integer, objectId, text } from '../utils/http.js';

const visible = { archived: false };

export async function findEvent(id) {
  const event = await Event.findOne({ _id: objectId(id), ...visible });
  if (!event) throw httpError(404, 'Événement introuvable.');
  return event;
}

export function eventData(event) {
  const { _id, title, description, category, startsAt, location, capacity, participants } = event;
  return { _id, title, description, category, startsAt, location, capacity, count: participants.length };
}

function eventFields(body = {}) {
  const startsAt = new Date(typeof body.startsAt === 'string' ? body.startsAt : NaN);
  if (Number.isNaN(startsAt.valueOf())) throw httpError(400, 'La date est invalide.');
  return {
    title: text(body.title, 'Le titre', 3, 90),
    description: text(body.description, 'La description', 1, 1200),
    location: text(body.location, 'Le lieu', 1, 120),
    category: text(body.category, 'La catégorie', 1, 30),
    capacity: integer(body.capacity, 'La capacité', 1, 200),
    startsAt,
  };
}

export async function listEvents(req, res) {
  const events = await Event.find(visible).sort({ startsAt: 1 });
  res.json(events.map(eventData));
}

export async function listMyEvents(req, res) {
  const events = await Event.find({ ...visible, participants: req.member._id }).sort({ startsAt: 1 });
  res.json(events.map(eventData));
}

export async function getEvent(req, res) {
  res.json(eventData(await findEvent(req.params.id)));
}

export async function listParticipants(req, res) {
  const event = await findEvent(req.params.id);
  await event.populate('participants', 'name email active');
  res.json(event.participants);
}

export async function createEvent(req, res) {
  const event = await Event.create(eventFields(req.body ?? {}));
  res.status(201).json(eventData(event));
}

export async function updateEvent(req, res) {
  const id = objectId(req.params.id);
  const fields = eventFields(req.body ?? {});
  const event = await Event.findOneAndUpdate(
    { _id: id, ...visible, $expr: { $lte: [{ $size: '$participants' }, fields.capacity] } },
    fields, { returnDocument: 'after', runValidators: true },
  );
  if (!event) {
    await findEvent(id);
    throw httpError(409, 'La capacité est inférieure au nombre d’inscriptions.');
  }
  res.json(eventData(event));
}

export async function archiveEvent(req, res) {
  const event = await Event.findOneAndUpdate(
    { _id: objectId(req.params.id), ...visible }, { archived: true },
  );
  if (!event) throw httpError(404, 'Événement introuvable.');
  res.status(204).end();
}

export async function joinEvent(req, res) {
  const id = objectId(req.params.id);
  const member = req.member._id;

  // La disponibilité et l’ajout sont vérifiés dans la même écriture MongoDB.
  const event = await Event.findOneAndUpdate({
    _id: id, ...visible, startsAt: { $gt: new Date() }, participants: { $ne: member },
    $expr: { $lt: [{ $size: '$participants' }, '$capacity'] },
  }, { $addToSet: { participants: member } }, { returnDocument: 'after' });

  if (event) return res.status(201).json(eventData(event));

  const current = await findEvent(id);
  if (current.participants.includes(member)) return res.json(eventData(current));
  if (current.startsAt <= new Date()) throw httpError(409, 'Les inscriptions sont closes.');
  throw httpError(409, 'Aucune place disponible.');
}

export async function leaveEvent(req, res) {
  const id = objectId(req.params.id);
  const event = await Event.findOneAndUpdate(
    { _id: id, ...visible, startsAt: { $gt: new Date() } },
    { $pull: { participants: req.member._id } }, { returnDocument: 'after' },
  );
  if (!event) {
    await findEvent(id);
    throw httpError(409, 'Les désinscriptions sont closes.');
  }
  res.json(eventData(event));
}
