import Match from '../models/Match.js';
import Allocation from '../models/Allocation.js';
import { createDefaultAllocations } from '../utils/allocationFactory.js';
import { getTeamFixtures, normalizeFixtureToMatch } from './apiFootballService.js';

export async function syncLigaMatches({ teamId, season, next = 30, createAllocations = true } = {}) {
  const resolvedTeamId = teamId || process.env.LIGA_TEAM_ID;
  const resolvedSeason = season || process.env.LIGA_SEASON || new Date().getFullYear();
  const resolvedNext = Number(next || process.env.LIGA_NEXT_MATCHES || 30);

  const fixtures = await getTeamFixtures({
    teamId: resolvedTeamId,
    season: resolvedSeason,
    next: resolvedNext
  });

  const results = [];

  for (const item of fixtures) {
    const normalized = normalizeFixtureToMatch(item);

    if (!normalized.externalId || !normalized.matchDate) {
      results.push({
        action: 'skipped',
        reason: 'El fixture no tenía ID externo o fecha',
        title: normalized.title
      });
      continue;
    }

    const existing = await Match.findOne({ externalId: normalized.externalId });
    const match = await Match.findOneAndUpdate(
      { externalId: normalized.externalId },
      { $set: normalized },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    let allocationResult = { requested: 0, created: 0, matched: 0 };
    if (createAllocations) {
      const allocationCount = await Allocation.countDocuments({ match: match._id });
      if (allocationCount === 0) {
        allocationResult = await createDefaultAllocations(match._id);
      }
    }

    results.push({
      action: existing ? 'updated' : 'created',
      matchId: match._id,
      externalId: match.externalId,
      title: match.title,
      matchDate: match.matchDate,
      allocationsCreated: allocationResult.created
    });
  }

  return {
    teamId: resolvedTeamId,
    season: resolvedSeason,
    requestedNext: resolvedNext,
    fixturesFound: fixtures.length,
    created: results.filter((item) => item.action === 'created').length,
    updated: results.filter((item) => item.action === 'updated').length,
    skipped: results.filter((item) => item.action === 'skipped').length,
    results
  };
}
