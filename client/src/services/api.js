const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

function getToken() {
  return localStorage.getItem('skybox_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'La solicitud falló');
  }

  return data;
}

export const api = {
  login: (email, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),
  me: () => request('/auth/me'),
  getUsers: () => request('/users'),
  getMatches: () => request('/matches'),
  createMatch: (payload) => request('/matches', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  searchFootballTeams: (search = 'LDU de Quito') => request(`/matches/external/team-search?search=${encodeURIComponent(search)}`),
  syncLigaMatches: (payload = {}) => request('/matches/sync/liga', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  getMatchAllocations: (matchId) => request(`/matches/${matchId}/allocations`),
  releaseAllocation: (id, releaseNote = '') => request(`/allocations/${id}/release`, {
    method: 'PATCH',
    body: JSON.stringify({ releaseNote })
  }),
  claimAllocation: (id, claimedNote = '') => request(`/allocations/${id}/claim`, {
    method: 'PATCH',
    body: JSON.stringify({ claimedNote })
  }),
  cancelRelease: (id) => request(`/allocations/${id}/cancel-release`, {
    method: 'PATCH'
  }),
  returnAllocation: (id) => request(`/allocations/${id}/return`, {
    method: 'PATCH'
  })
};
