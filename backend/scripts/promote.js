import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Member from '../models/Member.js';

const email = process.argv[2]?.trim().toLowerCase();
try {
  if (!email) throw new Error('Usage : npm run promote -- votre-adresse');
  await connectDB();
  const member = await Member.findOneAndUpdate({ email, active: true }, { role: 'admin' });
  if (!member) throw new Error('Créez d’abord ce compte depuis l’application.');
  console.log('Compte promu. Reconnectez-vous pour actualiser le menu.');
} catch (error) {
  console.error(error.name === 'Error' ? error.message : 'Promotion impossible. Vérifiez la connexion MongoDB.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
