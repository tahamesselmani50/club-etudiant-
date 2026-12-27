import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { handleError, notFound } from './middlewares/errors.js';
import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import memberRoutes from './routes/memberRoutes.js';
import cardRoutes from './routes/cardRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import Member from './models/Member.js';
import Event from './models/Event.js';
import Workshop from './models/Workshop.js';
import MembershipCard from './models/MembershipCard.js';
import Review from './models/Review.js';

const app = express();
const render = process.env.RENDER === 'true';
const port = Number(process.env.PORT || 5055);
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim());
if (render) app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '24kb' }));

app.get('/', (req, res) => res.redirect('/api/health'));
app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ service: 'Club Orbite API', database: ready ? 'connected' : 'unavailable' });
});
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/ai', aiRoutes);
app.use(notFound);
app.use(handleError);

try {
  if ((process.env.JWT_SECRET || '').length < 32) throw new Error('JWT_SECRET doit contenir au moins 32 caractères.');
  await connectDB();
  await Promise.all([Member, Event, Workshop, MembershipCard, Review].map((model) => model.init()));
  app.listen(port, render ? '0.0.0.0' : '127.0.0.1', () => console.log('API sur le port ' + port));
} catch (error) {
  console.error(error.name === 'MongooseServerSelectionError'
    ? 'MongoDB inaccessible. Vérifiez MONGODB_URI et l’accès réseau.'
    : 'Démarrage impossible : ' + error.name + (error.message.startsWith('JWT_SECRET') || error.message.startsWith('MONGODB_URI') ? ' — ' + error.message : ''));
  await mongoose.disconnect();
  process.exitCode = 1;
}
