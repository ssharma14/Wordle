// Login token storage and an authenticated fetch.
//
// The live site forwards /api to Cloud Run through Firebase Hosting, which
// strips every cookie except `__session` — so Payload's login cookie never
// reaches the backend. Instead we keep the JWT from the login response and
// send it as an Authorization header, which Payload accepts and Firebase
// passes through.
const TOKEN_KEY = 'wordle-token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const apiFetch = (path, options = {}) => {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `JWT ${token}`;
  return fetch(path, { ...options, headers });
};
