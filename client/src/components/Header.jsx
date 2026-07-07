import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Portal de Socios del Sky Box</p>
        <h1>SkyBox Share</h1>
      </div>
      <div className="user-area">
        <div>
          <strong>{user.name}</strong>
          <span>{user.role === 'admin' ? 'Socio administrador' : 'Socio'}</span>
        </div>
        <button className="ghost-button" onClick={logout}>Cerrar sesión</button>
      </div>
    </header>
  );
}
