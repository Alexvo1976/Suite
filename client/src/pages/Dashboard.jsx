import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import Header from '../components/Header.jsx';
import MatchList from '../components/MatchList.jsx';
import ResourceCard from '../components/ResourceCard.jsx';
import AdminCreateMatch from '../components/AdminCreateMatch.jsx';
import AdminSyncMatches from '../components/AdminSyncMatches.jsx';

function formatMatchDate(match) {
  if (match.kickoffTimeTbd) {
    const date = new Intl.DateTimeFormat('es-EC', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(match.matchDate));
    return `${date} · Hora por confirmar`;
  }

  return new Intl.DateTimeFormat('es-EC', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(match.matchDate));
}

function groupAllocations(allocations) {
  return {
    seats: allocations.filter((item) => item.type === 'seat'),
    parking: allocations.filter((item) => item.type === 'parking')
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [matchDetails, setMatchDetails] = useState(null);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadMatches(preferredMatchId) {
    const data = await api.getMatches();
    setMatches(data.matches);
    const nextMatchId = preferredMatchId || selectedMatchId || data.matches[0]?._id || '';
    setSelectedMatchId(nextMatchId);
    return nextMatchId;
  }

  async function loadAllocations(matchId) {
    if (!matchId) return;
    const data = await api.getMatchAllocations(matchId);
    setMatchDetails(data.match);
    setAllocations(data.allocations);
  }

  useEffect(() => {
    async function init() {
      setLoading(true);
      setError('');
      try {
        const matchId = await loadMatches();
        if (matchId) await loadAllocations(matchId);
      } catch (err) {
        setError(err.message || 'No se pudo cargar el panel');
      } finally {
        setLoading(false);
      }
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedMatchId) return;
    loadAllocations(selectedMatchId).catch((err) => setError(err.message || 'No se pudieron cargar los recursos del partido'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMatchId]);

  async function refreshCurrentMatch() {
    await loadAllocations(selectedMatchId);
  }

  async function handleCreateMatch(payload) {
    const data = await api.createMatch(payload);
    const matchId = await loadMatches(data.match._id);
    await loadAllocations(matchId);
  }

  async function handleSyncLigaMatches(payload) {
    const data = await api.syncLigaMatches(payload);
    setMatches(data.matches);

    const stillSelected = data.matches.some((match) => match._id === selectedMatchId);
    const nextMatchId = stillSelected ? selectedMatchId : data.matches[0]?._id || '';
    setSelectedMatchId(nextMatchId);

    if (nextMatchId) {
      await loadAllocations(nextMatchId);
    }

    return data;
  }

  async function releaseAllocation(id, note) {
    await api.releaseAllocation(id, note);
    await refreshCurrentMatch();
  }

  async function claimAllocation(id, note) {
    await api.claimAllocation(id, note);
    await refreshCurrentMatch();
  }

  async function cancelRelease(id) {
    await api.cancelRelease(id);
    await refreshCurrentMatch();
  }

  async function returnAllocation(id) {
    await api.returnAllocation(id);
    await refreshCurrentMatch();
  }

  const grouped = useMemo(() => groupAllocations(allocations), [allocations]);
  const summary = useMemo(() => {
    const released = allocations.filter((item) => item.status === 'released').length;
    const claimed = allocations.filter((item) => item.status === 'claimed').length;
    const mine = allocations.filter((item) => {
      const ownerId = item.owner?._id || item.owner?.id;
      const holderId = item.currentHolder?._id || item.currentHolder?.id;
      return ownerId === user.id || holderId === user.id;
    }).length;

    return { total: allocations.length, released, claimed, mine };
  }, [allocations, user.id]);

  if (loading) {
    return <div className="app-loading">Cargando recursos del sky box...</div>;
  }

  return (
    <div className="app-shell">
      <Header />

      {error && <div className="alert error">{error}</div>}

      <div className="dashboard-toolbar">
        <div className="summary-card">
          <span>Recursos totales</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="summary-card available">
          <span>Disponibles ahora</span>
          <strong>{summary.released}</strong>
        </div>
        <div className="summary-card claimed">
          <span>Reclamados por socios</span>
          <strong>{summary.claimed}</strong>
        </div>
        <div className="summary-card mine">
          <span>Relacionados conmigo</span>
          <strong>{summary.mine}</strong>
        </div>
        {user.role === 'admin' && <AdminCreateMatch onCreate={handleCreateMatch} />}
        {user.role === 'admin' && <AdminSyncMatches onSync={handleSyncLigaMatches} />}
      </div>

      <div className="dashboard-grid">
        <MatchList matches={matches} selectedMatchId={selectedMatchId} onSelect={setSelectedMatchId} />

        <main className="resource-panel">
          {matchDetails ? (
            <>
              <section className="hero-panel">
                <div>
                  <p className="eyebrow">Partido seleccionado</p>
                  <h2>{matchDetails.title}</h2>
                  <p>{formatMatchDate(matchDetails)}</p>
                  <p className="muted">
                    {matchDetails.stadium}
                    {matchDetails.city ? `, ${matchDetails.city}` : ''}
                  </p>
                  <div className="match-tags">
                    {matchDetails.competition && <span>{matchDetails.competition}</span>}
                    {matchDetails.round && <span>{matchDetails.round}</span>}
                    {matchDetails.apiStatus && <span>{matchDetails.apiStatus}</span>}
                    <span>{matchDetails.source === 'api-football' ? 'Importado' : 'Manual'}</span>
                  </div>
                  {matchDetails.notes && <p className="match-note">{matchDetails.notes}</p>}
                </div>
                <button className="ghost-button" onClick={refreshCurrentMatch}>Actualizar</button>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <h2>Asientos</h2>
                  <span>{grouped.seats.length} en total</span>
                </div>
                <div className="resource-grid">
                  {grouped.seats.map((allocation) => (
                    <ResourceCard
                      key={allocation._id}
                      allocation={allocation}
                      currentUser={user}
                      onRelease={releaseAllocation}
                      onClaim={claimAllocation}
                      onCancelRelease={cancelRelease}
                      onReturn={returnAllocation}
                    />
                  ))}
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <h2>Parqueaderos</h2>
                  <span>{grouped.parking.length} en total</span>
                </div>
                <div className="resource-grid parking-grid">
                  {grouped.parking.map((allocation) => (
                    <ResourceCard
                      key={allocation._id}
                      allocation={allocation}
                      currentUser={user}
                      onRelease={releaseAllocation}
                      onClaim={claimAllocation}
                      onCancelRelease={cancelRelease}
                      onReturn={returnAllocation}
                    />
                  ))}
                </div>
              </section>
            </>
          ) : (
            <section className="panel empty-panel">
              <h2>Aún no hay partidos</h2>
              <p>Agrega un partido manualmente o importa partidos de Liga de Quito para crear asignaciones para los 9 asientos y 2 parqueaderos.</p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
