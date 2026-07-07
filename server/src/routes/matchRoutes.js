import express from 'express';
import Match from '../models/Match.js';
import Allocation from '../models/Allocation.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createDefaultAllocations } from '../utils/allocationFactory.js';
import { syncLigaMatches } from '../services/matchSyncService.js';
import { searchFootballTeams } from '../services/apiFootballService.js';

const router = express.Router();

router.get('/', protect, asyncHandler(async (req, res) => {
  const matches = await Match.find().sort({ matchDate: 1 });
  res.json({ matches });
}));

router.post('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const {
    title,
    opponent,
    competition,
    stadium,
    city,
    matchDate,
    kickoffTimeTbd = false,
    notes,
    createAllocations = true
  } = req.body;

  if (!title || !matchDate) {
    res.status(400);
    throw new Error('El título y la fecha del partido son obligatorios.');
  }

  const match = await Match.create({
    title,
    opponent,
    competition,
    stadium,
    city,
    matchDate,
    kickoffTimeTbd,
    notes,
    source: 'manual',
    createdBy: req.user._id
  });

  if (createAllocations) {
    await createDefaultAllocations(match._id);
  }

  res.status(201).json({ match });
}));

router.get('/external/team-search', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const search = req.query.search || 'LDU de Quito';
  const teams = await searchFootballTeams(search);

  res.json({ teams });
}));

router.post('/sync/liga', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const {
    teamId,
    season,
    next = process.env.LIGA_NEXT_MATCHES || 30,
    createAllocations = true
  } = req.body || {};

  const summary = await syncLigaMatches({ teamId, season, next, createAllocations });
  const matches = await Match.find().sort({ matchDate: 1 });

  res.json({ summary, matches });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const match = await Match.findById(req.params.id);
  if (!match) {
    res.status(404);
    throw new Error('No se encontró el partido.');
  }
  res.json({ match });
}));

router.get('/:id/allocations', protect, asyncHandler(async (req, res) => {
  const match = await Match.findById(req.params.id);
  if (!match) {
    res.status(404);
    throw new Error('No se encontró el partido.');
  }

  const allocations = await Allocation.find({ match: match._id })
    .populate('owner', 'name email')
    .populate('currentHolder', 'name email')
    .sort({ type: 1, label: 1 });

  res.json({ match, allocations });
}));

export default router;
