import Workshop from '../models/Workshop.js';
import { httpError, integer, objectId, text } from '../utils/http.js';
import { findEvent } from './eventController.js';

function fields(body = {}) {
  return {
    title: text(body.title, 'Le titre', 2, 90),
    description: text(body.description, 'La description', 1, 600),
    duration: integer(body.duration, 'La durée', 10, 480),
  };
}

export async function listWorkshops(req, res) {
  const event = await findEvent(req.params.id);
  res.json(await Workshop.find({ event: event._id }).sort({ createdAt: 1 }));
}

export async function createWorkshop(req, res) {
  const event = await findEvent(req.params.id);
  res.status(201).json(await Workshop.create({ ...fields(req.body ?? {}), event: event._id }));
}

export async function updateWorkshop(req, res) {
  const event = await findEvent(req.params.id);
  const workshop = await Workshop.findOneAndUpdate(
    { _id: objectId(req.params.itemId), event: event._id }, fields(req.body ?? {}),
    { returnDocument: 'after', runValidators: true },
  );
  if (!workshop) throw httpError(404, 'Atelier introuvable.');
  res.json(workshop);
}

export async function deleteWorkshop(req, res) {
  const event = await findEvent(req.params.id);
  const result = await Workshop.deleteOne({ _id: objectId(req.params.itemId), event: event._id });
  if (!result.deletedCount) throw httpError(404, 'Atelier introuvable.');
  res.status(204).end();
}
