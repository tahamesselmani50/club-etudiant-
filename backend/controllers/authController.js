import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Member from '../models/Member.js';
import { httpError, text } from '../utils/http.js';

function normalizedEmail(value) {
  const email = text(value, 'L’adresse e-mail', 5, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, 'L’adresse e-mail est invalide.');
  return email;
}

export function memberData(member) {
  const { _id, name, email, role, active } = member;
  return { _id, name, email, role, active };
}

function session(member) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(member._id), issuer: 'club-orbite', audience: 'club-orbite-web',
    algorithm: 'HS256', expiresIn: '1h',
  });
  return { member: memberData(member), token };
}

export async function register(req, res) {
  const { name, email, password } = req.body || {};
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw httpError(400, 'Le mot de passe doit contenir au moins 8 caractères et tenir dans 72 octets.');
  }
  const fields = { name: text(name, 'Le nom', 2, 80), email: normalizedEmail(email) };
  if (await Member.exists({ email: fields.email })) throw httpError(409, 'Un compte utilise déjà cette adresse.');
  const passwordHash = await bcrypt.hash(password, 12);
  const member = await Member.create({ ...fields, passwordHash });
  res.status(201).json(session(member));
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof password !== 'string' || Buffer.byteLength(password) > 72) {
    throw httpError(400, 'Le mot de passe fourni est invalide.');
  }
  const member = await Member.findOne({ email: normalizedEmail(email), active: true }).select('+passwordHash');
  if (!member || !(await bcrypt.compare(password, member.passwordHash))) {
    throw httpError(401, 'Adresse e-mail ou mot de passe incorrect.');
  }
  res.json(session(member));
}

export function me(req, res) {
  res.json(memberData(req.member));
}
