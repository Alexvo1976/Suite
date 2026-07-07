import React, { useState } from 'react';
import { api } from '../services/api.js';

export default function AdminSyncMatches({ onSync }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    teamId: '',
    season: new Date().getFullYear(),
    next: 30,
    createAllocations: true
  });
  const [teamSearch, setTeamSearch] = useState('LDU de Quito');
  const [teams, setTeams] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [searching, setSearching] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleTeamSearch() {
    setSearching(true);
    setError('');
    setTeams([]);

    try {
      const result = await api.searchFootballTeams(teamSearch || 'LDU de Quito');
      setTeams(result.teams || []);
    } catch (err) {
      setError(err.message || 'No se pudieron buscar equipos');
    } finally {
      setSearching(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSyncing(true);
    setError('');
    setSummary(null);

    try {
      const result = await onSync({
        teamId: form.teamId || undefined,
        season: form.season || undefined,
        next: Number(form.next) || 30,
        createAllocations: form.createAllocations
      });
      setSummary(result.summary);
    } catch (err) {
      setError(err.message || 'No se pudieron importar los partidos');
    } finally {
      setSyncing(false);
    }
  }

  if (!open) {
    return (
      <button className="ghost-button small" onClick={() => setOpen(true)}>
        Importar partidos de Liga
      </button>
    );
  }

  return (
    <section className="panel admin-panel sync-panel">
      <div className="panel-heading">
        <div>
          <h2>Importar partidos de Liga de Quito</h2>
          <p className="muted compact">Importa partidos desde API-Football a MongoDB y crea las asignaciones de 9 asientos + 2 parqueaderos.</p>
        </div>
        <button className="ghost-button" onClick={() => setOpen(false)}>Cerrar</button>
      </div>

      <div className="team-search-box">
        <label>
          Buscar ID del equipo
          <input
            value={teamSearch}
            onChange={(event) => setTeamSearch(event.target.value)}
            placeholder="LDU de Quito"
          />
        </label>
        <button type="button" className="ghost-button" onClick={handleTeamSearch} disabled={searching}>
          {searching ? 'Buscando...' : 'Buscar equipo'}
        </button>
      </div>

      {teams.length > 0 && (
        <div className="team-results">
          {teams.slice(0, 6).map((item) => (
            <button
              key={item.team.id}
              type="button"
              onClick={() => updateField('teamId', String(item.team.id))}
            >
              {item.team.logo && <img src={item.team.logo} alt="" />}
              <span>
                <strong>{item.team.name}</strong>
                <small>ID {item.team.id} · {item.team.country}</small>
              </span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-form">
        <label>
          ID del equipo
          <input
            value={form.teamId}
            onChange={(event) => updateField('teamId', event.target.value)}
            placeholder="Déjalo en blanco para usar LIGA_TEAM_ID desde server/.env"
          />
        </label>
        <label>
          Temporada
          <input
            type="number"
            value={form.season}
            onChange={(event) => updateField('season', event.target.value)}
            placeholder="2026"
          />
        </label>
        <label>
          Número de partidos a importar
          <input
            type="number"
            min="1"
            max="50"
            value={form.next}
            onChange={(event) => updateField('next', event.target.value)}
          />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.createAllocations}
            onChange={(event) => updateField('createAllocations', event.target.checked)}
          />
          Crear asignaciones de asientos y parqueaderos para los partidos nuevos importados
        </label>

        {error && <div className="alert error">{error}</div>}
        {summary && (
          <div className="alert success">
            Importados {summary.fixturesFound} partidos. Creados {summary.created}, actualizados {summary.updated}, omitidos {summary.skipped}.
          </div>
        )}

        <button className="primary-button" disabled={syncing}>
          {syncing ? 'Importando...' : 'Importar desde API-Football'}
        </button>
      </form>
    </section>
  );
}
