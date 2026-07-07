import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { syncLigaMatches } from '../services/matchSyncService.js';

dotenv.config();

async function run() {
  await connectDB();

  const summary = await syncLigaMatches({
    teamId: process.env.LIGA_TEAM_ID,
    season: process.env.LIGA_SEASON,
    next: process.env.LIGA_NEXT_MATCHES || 30,
    createAllocations: true
  });

  console.log(JSON.stringify(summary, null, 2));
  await mongoose.connection.close();
}

run().catch(async (error) => {
  console.error(error.message || error);
  await mongoose.connection.close();
  process.exit(1);
});
