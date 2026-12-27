import jwt from 'jsonwebtoken';
import Member from '../models/Member.js';
import { httpError } from '../utils/http.js';

export async function protect(req, res, next) {
  const match = /^Bearer ([^ ]+)$/i.exec(req.get('Authorization') || '');
  if (!match) throw httpError(401, 'Connectez-vous pour continuer.');

  let payload;
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256'], issuer: 'club-orbite', audience: 'club-orbite-web',
    });
  } catch {
    throw httpError(401, 'Session expirée ou invalide.');
  }

  req.member = await Member.findOne({ _id: payload.sub, active: true });
  if (!req.member) throw httpError(401, 'Ce compte est indisponible.');
  next();
}

export function adminOnly(req, res, next) {
  if (req.member.role !== 'admin') throw httpError(403, 'Accès réservé à l’administration.');
  next();
}
