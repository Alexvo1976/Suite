import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const demoAccounts = [
  { name: 'Alex / Admin', email: 'alex@skybox.com' },
  { name: 'María / 3 asientos', email: 'maria@skybox.com' },
  { name: 'Juan / 2 asientos', email: 'juan@skybox.com' },
  { name: 'Sofía / 2 asientos', email: 'sofia@skybox.com' }
];

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('alex@skybox.com');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">SB</div>
        <p className="eyebrow">Portal de Socios del Sky Box</p>
        <h1>SkyBox Share</h1>
        <p className="muted">
          Libera asientos o parqueaderos cuando no puedas asistir a un partido, y permite que otro socio los reclame.
        </p>

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Correo electrónico
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
          </label>
          <label>
            Contraseña
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
          </label>
          {error && <div className="alert error">{error}</div>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="demo-box">
          <strong>Cuentas de prueba cargadas</strong>
          <p>Contraseña para todas las cuentas: <code>Password123!</code></p>
          <div className="demo-grid">
            {demoAccounts.map((account) => (
              <button key={account.email} type="button" onClick={() => setEmail(account.email)}>
                <span>{account.name}</span>
                <small>{account.email}</small>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
