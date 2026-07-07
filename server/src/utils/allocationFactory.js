import Allocation from '../models/Allocation.js';
import User from '../models/User.js';

export async function createDefaultAllocations(matchId) {
  const users = await User.find().sort({ name: 1 });
  const operations = [];

  for (const user of users) {
    for (const seat of user.defaultSeats || []) {
      operations.push({
        updateOne: {
          filter: { match: matchId, type: 'seat', label: seat },
          update: {
            $setOnInsert: {
              match: matchId,
              type: 'seat',
              label: seat,
              owner: user._id,
              currentHolder: user._id,
              status: 'owned'
            }
          },
          upsert: true
        }
      });
    }

    for (const parking of user.defaultParking || []) {
      operations.push({
        updateOne: {
          filter: { match: matchId, type: 'parking', label: parking },
          update: {
            $setOnInsert: {
              match: matchId,
              type: 'parking',
              label: parking,
              owner: user._id,
              currentHolder: user._id,
              status: 'owned'
            }
          },
          upsert: true
        }
      });
    }
  }

  if (operations.length === 0) {
    return { requested: 0, created: 0, matched: 0 };
  }

  const result = await Allocation.bulkWrite(operations, { ordered: false });

  return {
    requested: operations.length,
    created: result.upsertedCount || 0,
    matched: result.matchedCount || 0
  };
}
