import React, { useState } from 'react';

function statusText(allocation) {
  if (allocation.status === 'owned') return 'Lo usa el propietario';
  if (allocation.status === 'released') return 'Disponible';
  if (allocation.status === 'claimed') return 'Reclamado';
  return allocation.status;
}

export default function ResourceCard({ allocation, currentUser, onRelease, onClaim, onCancelRelease, onReturn }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const ownerId = allocation.owner?._id || allocation.owner?.id;
  const holderId = allocation.currentHolder?._id || allocation.currentHolder?.id;
  const isOwner = ownerId === currentUser.id;
  const isHolder = holderId === currentUser.id;
  const isAvailable = allocation.status === 'released';
  const isClaimed = allocation.status === 'claimed';
  const typeLabel = allocation.type === 'parking' ? 'Parqueadero' : 'Asiento';

  async function run(action) {
    setBusy(true);
    try {
      await action();
      setNote('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`resource-card ${allocation.type} ${allocation.status}`}>
      <div className="resource-topline">
        <span className="resource-label">{allocation.label}</span>
        <span className="pill">{typeLabel}</span>
      </div>

      <div className="status-row">
        <strong>{statusText(allocation)}</strong>
        <span className={`dot ${allocation.status}`} />
      </div>

      <div className="resource-meta">
        <p><span>Propietario:</span> {allocation.owner?.name}</p>
        <p><span>Lo usa:</span> {allocation.currentHolder?.name || 'Nadie todavía'}</p>
        {allocation.releaseNote && <p><span>Nota:</span> {allocation.releaseNote}</p>}
      </div>

      {(isOwner || isHolder || isAvailable) && (
        <textarea
          placeholder="Nota opcional, por ejemplo: No puedo ir, el primer socio que lo reclame puede usarlo."
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
        />
      )}

      <div className="resource-actions">
        {(isOwner || isHolder) && allocation.status === 'owned' && (
          <button disabled={busy} onClick={() => run(() => onRelease(allocation._id, note))}>
            Liberar
          </button>
        )}

        {isOwner && allocation.status === 'released' && (
          <button disabled={busy} onClick={() => run(() => onCancelRelease(allocation._id))}>
            Cancelar liberación
          </button>
        )}

        {isAvailable && !isOwner && (
          <button disabled={busy} className="claim-button" onClick={() => run(() => onClaim(allocation._id, note))}>
            Reclamar
          </button>
        )}

        {isClaimed && isHolder && !isOwner && (
          <button disabled={busy} onClick={() => run(() => onReturn(allocation._id))}>
            Devolver
          </button>
        )}
      </div>
    </article>
  );
}
