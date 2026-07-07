import express from 'express';
import Allocation from '../models/Allocation.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

function populateAllocation(query) {
  return query.populate('owner', 'name email').populate('currentHolder', 'name email').populate('match', 'title matchDate stadium city source');
}

router.patch('/:id/release', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('No se encontró la asignación del recurso.');
  }

  const userId = String(req.user._id);
  const isOwner = String(allocation.owner) === userId;
  const isCurrentHolder = allocation.currentHolder && String(allocation.currentHolder) === userId;

  if (!isOwner && !isCurrentHolder) {
    res.status(403);
    throw new Error('Solo puedes liberar un asiento o parqueadero que sea tuyo o que estés usando actualmente.');
  }

  if (allocation.status === 'released') {
    res.status(400);
    throw new Error('Este recurso ya está disponible.');
  }

  allocation.status = 'released';
  allocation.currentHolder = null;
  allocation.releaseNote = req.body.releaseNote || '';
  allocation.claimedNote = '';
  allocation.releasedAt = new Date();
  allocation.claimedAt = null;

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

router.patch('/:id/claim', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('No se encontró la asignación del recurso.');
  }

  if (allocation.status !== 'released') {
    res.status(400);
    throw new Error('Este recurso no está disponible para reclamar.');
  }

  if (String(allocation.owner) === String(req.user._id)) {
    res.status(400);
    throw new Error('Este recurso ya te pertenece originalmente. Usa cancelar liberación.');
  }

  allocation.status = 'claimed';
  allocation.currentHolder = req.user._id;
  allocation.claimedNote = req.body.claimedNote || '';
  allocation.claimedAt = new Date();

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

router.patch('/:id/cancel-release', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('No se encontró la asignación del recurso.');
  }

  if (String(allocation.owner) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Solo el propietario original puede cancelar la liberación.');
  }

  if (allocation.status === 'claimed') {
    res.status(400);
    throw new Error('Este recurso ya fue reclamado. Pide al socio que lo tiene que lo devuelva.');
  }

  allocation.status = 'owned';
  allocation.currentHolder = req.user._id;
  allocation.releaseNote = '';
  allocation.claimedNote = '';
  allocation.releasedAt = null;
  allocation.claimedAt = null;

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

router.patch('/:id/return', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('No se encontró la asignación del recurso.');
  }

  if (allocation.status !== 'claimed') {
    res.status(400);
    throw new Error('Solo se pueden devolver recursos reclamados.');
  }

  if (!allocation.currentHolder || String(allocation.currentHolder) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Solo el socio que reclamó este recurso puede devolverlo.');
  }

  allocation.status = 'released';
  allocation.currentHolder = null;
  allocation.claimedNote = '';
  allocation.claimedAt = null;

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

export default router;
