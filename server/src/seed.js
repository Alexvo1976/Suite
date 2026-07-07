import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Match from './models/Match.js';
import Allocation from './models/Allocation.js';
import { liga2026ManualMatches } from './data/liga2026ManualMatches.js';

dotenv.config();

const password = 'Password123!';

const partners = [
  {
    name: 'Alex Villavicencio',
    email: 'alex@skybox.com',
    role: 'admin',
    defaultSeats: ['S1', 'S2'],
    defaultParking: ['P1']
  },
  {
    name: 'María Socia',
    email: 'maria@skybox.com',
    role: 'partner',
    defaultSeats: ['S3', 'S4', 'S5'],
    defaultParking: ['P2']
  },
  {
    name: 'Juan Socio',
    email: 'juan@skybox.com',
    role: 'partner',
    defaultSeats: ['S6', 'S7'],
    defaultParking: []
  },
  {
    name: 'Sofía Socia',
    email: 'sofia@skybox.com',
    role: 'partner',
    defaultSeats: ['S8', 'S9'],
    defaultParking: []
  }
];

const matchesSeed = liga2026ManualMatches;

async function createAllocationsForMatch(match, usersByEmail) {
  const allocations = [];

  for (const partner of partners) {
    const owner = usersByEmail[partner.email];

    for (const seat of partner.defaultSeats) {
      allocations.push({
        match: match._id,
        type: 'seat',
        label: seat,
        owner: owner._id,
        currentHolder: owner._id,
        status: 'owned'
      });
    }

    for (const parking of partner.defaultParking) {
      allocations.push({
        match: match._id,
        type: 'parking',
        label: parking,
        owner: owner._id,
        currentHolder: owner._id,
        status: 'owned'
      });
    }
  }

  await Allocation.insertMany(allocations);
}

async function seed() {
  await connectDB();

  console.log('Limpiando datos anteriores...');
  await Allocation.deleteMany({});
  await Match.deleteMany({});
  await User.deleteMany({});

  console.log('Creando socios...');
  const usersByEmail = {};
  for (const partner of partners) {
    const user = await User.create({
      ...partner,
      passwordHash: await User.hashPassword(password)
    });
    usersByEmail[partner.email] = user;
  }

  console.log('Creando partidos y asignaciones...');
  for (const matchData of matchesSeed) {
    const match = await Match.create({
      ...matchData,
      createdBy: usersByEmail['alex@skybox.com']._id
    });
    await createAllocationsForMatch(match, usersByEmail);
  }

  console.log('\nCarga inicial completa. Cuentas de acceso:');
  for (const partner of partners) {
    console.log(`${partner.name}: ${partner.email} / ${password}`);
  }

  await mongoose.connection.close();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.connection.close();
  process.exit(1);
});
