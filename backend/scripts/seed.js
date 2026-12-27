import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Event from '../models/Event.js';
import Workshop from '../models/Workshop.js';

const examples = [
  ['Build Night : de l’idée au prototype', 'Hackathon', 7, 'Fab Lab · Sousse', 32,
    'Une soirée pour imaginer et construire un prototype en équipe, avec les membres du club en soutien.'],
  ['Premiers pas avec React', 'Formation', 12, 'Salle B12 · Campus', 24,
    'Prenez en main les composants, les formulaires et les hooks dans un exercice guidé.'],
  ['Rencontre des nouveaux membres', 'Rencontre', 17, 'Espace étudiant · Campus', 45,
    'Découvrez les équipes du club, posez vos questions et rejoignez votre premier projet.'],
  ['Design, code et communauté', 'Conférence', 24, 'Amphithéâtre A · Campus', 80,
    'Des étudiants présentent leurs projets et échangent sur la collaboration entre développeurs et designers.'],
];

try {
  await connectDB();
  for (const [title, category, days, location, capacity, description] of examples) {
    const startsAt = new Date(Date.now() + days * 86_400_000);
    startsAt.setUTCHours(16, 0, 0, 0);
    const event = await Event.findOneAndUpdate(
      { title }, { $setOnInsert: { title, category, startsAt, location, capacity, description } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    if (category === 'Hackathon' && !event.archived) {
      await Workshop.updateOne({ event: event._id, title: 'Du problème au pitch' }, {
        $setOnInsert: {
          event: event._id, title: 'Du problème au pitch', duration: 45,
          description: 'Choisissez une idée par équipe et présentez-la en deux minutes.',
        },
      }, { upsert: true, runValidators: true });
    }
  }
  console.log('Programme de démonstration disponible.');
} catch {
  console.error('Le programme de démonstration n’a pas pu être ajouté.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
