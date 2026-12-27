import MembershipCard from '../models/MembershipCard.js';
import Member from '../models/Member.js';
import { httpError, objectId } from '../utils/http.js';

export async function myCard(req, res) {
  const card = await MembershipCard.findOne({ member: req.member._id }).populate('member', 'name');
  res.json(card);
}

export async function listCards(req, res) {
  res.json(await MembershipCard.find().sort({ joinedAt: -1 }).populate('member', 'name email active'));
}

export async function createCard(req, res) {
  const member = await Member.findOne({ _id: objectId(req.body?.member), active: true });
  if (!member) throw httpError(404, 'Compte actif introuvable.');
  const card = await MembershipCard.create({
    member: member._id, number: 'ORB-' + String(member._id).toUpperCase(),
  });
  res.status(201).json(await card.populate('member', 'name email'));
}

export async function updateCard(req, res) {
  const { status } = req.body || {};
  if (!['active', 'suspended'].includes(status)) throw httpError(400, 'Statut de carte invalide.');
  const card = await MembershipCard.findByIdAndUpdate(
    objectId(req.params.id), { status }, { returnDocument: 'after', runValidators: true },
  );
  if (!card) throw httpError(404, 'Carte introuvable.');
  res.json(card);
}

export async function deleteCard(req, res) {
  const result = await MembershipCard.deleteOne({ _id: objectId(req.params.id) });
  if (!result.deletedCount) throw httpError(404, 'Carte introuvable.');
  res.status(204).end();
}
