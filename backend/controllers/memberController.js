import Member from '../models/Member.js';
import { httpError, objectId, text } from '../utils/http.js';
import { memberData } from './authController.js';

export async function listMembers(req, res) {
  res.json(await Member.find().sort({ name: 1 }).select('name email role active'));
}

export async function updateProfile(req, res) {
  req.member.name = text(req.body?.name, 'Le nom', 2, 80);
  await req.member.save();
  res.json(memberData(req.member));
}

export async function updateMember(req, res) {
  const id = objectId(req.params.id);
  const { name, active } = req.body || {};
  if (typeof active !== 'boolean') throw httpError(400, 'Indiquez le statut du compte.');
  const member = await Member.findOneAndUpdate(
    { _id: id, role: 'member' }, { name: text(name, 'Le nom', 2, 80), active },
    { returnDocument: 'after', runValidators: true },
  );
  if (!member) throw httpError(404, 'Compte membre introuvable.');
  res.json(memberData(member));
}

export async function deactivateMember(req, res) {
  const member = await Member.findOneAndUpdate(
    { _id: objectId(req.params.id), role: 'member' }, { active: false },
  );
  if (!member) throw httpError(404, 'Compte membre introuvable.');
  res.status(204).end();
}
