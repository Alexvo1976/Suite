import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Match from '../models/Match.js';
import Allocation from '../models/Allocation.js';
import { createDefaultAllocations } from '../utils/allocationFactory.js';
import { liga2026ManualMatches } from '../data/liga2026ManualMatches.js';

dotenv.config();

async function importLigaManualMatches() {
  await connectDB();

  const admin = await User.findOne({ email: 'alex@skybox.com' });
  if (!admin) {
    throw new Error('No admin user found. Run "npm run seed --prefix server" first, then run this import again.');
  }

  const results = [];

  for (const matchData of liga2026ManualMatches) {
    const existing = await Match.findOne({ externalId: matchData.externalId });

    const match = await Match.findOneAndUpdate(
      { externalId: matchData.externalId },
      {
        $set: {
          ...matchData,
          matchDate: new Date(matchData.matchDate),
          createdBy: admin._id
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    let allocationResult = { requested: 0, created: 0, matched: 0 };
    const allocationCount = await Allocation.countDocuments({ match: match._id });
    if (allocationCount === 0) {
      allocationResult = await createDefaultAllocations(match._id);
    }

    results.push({
      action: existing ? 'updated' : 'created',
      title: match.title,
      matchDate: match.matchDate,
      kickoffTimeTbd: match.kickoffTimeTbd,
      allocationsCreated: allocationResult.created
    });
  }

  console.log(`Calendario manual de Liga importado: ${results.length} partidos`);
  console.table(results.map((item) => ({
    action: item.action,
    title: item.title,
    date: item.matchDate.toISOString(),
    tbd: item.kickoffTimeTbd,
    allocationsCreated: item.allocationsCreated
  })));
}

importLigaManualMatches()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
