import React, { useState } from 'react';

export default function AdminCreateMatch({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    opponent: '',
    competition: 'Partido de Liga',
    stadium: 'Estadio del Sky Box',
    city: '',
    matchDate: '',
    kickoffTimeTbd: false,
    notes: '',
    createAllocations: true
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onCreate({
        ...form,
        matchDate: new Date(form.matchDate).toISOString()
      });
      setForm({
        title: '',
        opponent: '',
        competition: 'Partido de Liga',
        stadium: 'Estadio del Sky Box',
        city: '',
        matchDate: '',
        kickoffTimeTbd: false,
        notes: '',
        createAllocations: true
      });
      setOpen(false);
    } catch (err) {
      setError(err.message || 'No se pudo crear el partido');
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button className="primary-button small" onClick={() => setOpen(true)}>
        + Agregar partido
      </button>
    );
  }

  return (
    <section className="panel admin-panel">
      <div className="panel-heading">
        <h2>Crear partido</h2>
        <button className="ghost-button" onClick={() => setOpen(false)}>Cerrar</button>
      </div>
      <form onSubmit={handleSubmit} className="admin-form">
        <label>
          Título
          <input value={form.title} onChange={(event) => updateField('title', event.target.value)} required />
        </label>
        <label>
          Rival
          <input value={form.opponent} onChange={(event) => updateField('opponent', event.target.value)} />
        </label>
        <label>
          Competición
          <input value={form.competition} onChange={(event) => updateField('competition', event.target.value)} />
        </label>
        <label>
          Estadio
          <input value={form.stadium} onChange={(event) => updateField('stadium', event.target.value)} />
        </label>
        <label>
          Ciudad
          <input value={form.city} onChange={(event) => updateField('city', event.target.value)} />
        </label>
        <label>
          Fecha y hora del partido
          <input type="datetime-local" value={form.matchDate} onChange={(event) => updateField('matchDate', event.target.value)} required />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.kickoffTimeTbd}
            onChange={(event) => updateField('kickoffTimeTbd', event.target.checked)}
          />
          Hora de inicio por confirmar
        </label>
        <label>
          Notas
          <textarea value={form.notes} onChange={(event) => updateField('notes', event.target.value)} rows={2} />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.createAllocations}
            onChange={(event) => updateField('createAllocations', event.target.checked)}
          />
          Crear automáticamente las asignaciones de 9 asientos + 2 parqueaderos
        </label>
        {error && <div className="alert error">{error}</div>}
        <button className="primary-button" disabled={saving}>
          {saving ? 'Creando...' : 'Crear partido'}
        </button>
      </form>
    </section>
  );
}
