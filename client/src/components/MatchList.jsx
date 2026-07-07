import React from 'react';

function formatMatchDate(match) {
  if (match.kickoffTimeTbd) {
    const date = new Intl.DateTimeFormat('es-EC', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(new Date(match.matchDate));
    return `${date} · Hora por confirmar`;
  }

  return new Intl.DateTimeFormat('es-EC', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(match.matchDate));
}

export default function MatchList({ matches, selectedMatchId, onSelect }) {
  return (
    <aside className="panel match-list">
      <div className="panel-heading">
        <h2>Partidos</h2>
        <span>{matches.length}</span>
      </div>
      <div className="match-buttons">
        {matches.map((match) => (
          <button
            key={match._id}
            type="button"
            className={selectedMatchId === match._id ? 'active' : ''}
            onClick={() => onSelect(match._id)}
          >
            <strong>{match.title}</strong>
            <span>{formatMatchDate(match)}</span>
            <small>{match.stadium}{match.city ? `, ${match.city}` : ''}</small>
            <small className="source-line">{match.source === 'api-football' ? 'Importado de API-Football' : 'Partido manual'}</small>
          </button>
        ))}
      </div>
    </aside>
  );
}
