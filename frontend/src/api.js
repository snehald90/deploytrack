const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Small fetch wrapper: returns parsed JSON or throws an Error with a readable message.
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }

  if (!res.ok) {
    const details = data.details ? `: ${data.details.join(', ')}` : '';
    throw new Error((data.message || 'Request failed') + details);
  }
  return data;
}

export const toQuery = (params) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== '' && v != null && q.set(k, v));
  return q.toString();
};
