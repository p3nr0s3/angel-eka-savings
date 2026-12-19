async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  authStatus: () => request('/api/auth/status'),
  login: (password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  getPlanner: () => request('/api/planner'),
  saveSettings: (settings) =>
    request('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
  createDeposit: (payload) =>
    request('/api/deposits', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDeposit: (id, payload) =>
    request(`/api/deposits/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteDeposit: (id) =>
    request(`/api/deposits/${id}`, { method: 'DELETE' }),
  createWithdrawal: (payload) =>
    request('/api/withdrawals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateWithdrawal: (id, payload) =>
    request(`/api/withdrawals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteWithdrawal: (id) =>
    request(`/api/withdrawals/${id}`, { method: 'DELETE' }),
};
