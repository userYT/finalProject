import axios from 'axios';

// ---- Token storage (devlab slide 16) ----
// "Keep me signed in" ON  -> localStorage: survives closing the tab, ends when the token expires.
// "Keep me signed in" OFF -> sessionStorage: signed out when the tab is closed.
export function getToken() {
  return sessionStorage.getItem('token') || localStorage.getItem('token');
}

export function getSavedUser() {
  const saved = sessionStorage.getItem('user') || localStorage.getItem('user');
  try {
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveSession(token, user, remember) {
  clearSession();
  const store = remember ? localStorage : sessionStorage;
  store.setItem('token', token);
  store.setItem('user', JSON.stringify(user));
}

export function saveUser(user) {
  const store = sessionStorage.getItem('token') ? sessionStorage : localStorage;
  store.setItem('user', JSON.stringify(user));
}

export function clearSession() {
  for (const store of [localStorage, sessionStorage]) {
    store.removeItem('token');
    store.removeItem('user');
  }
}

// Reads the expiry time inside the JWT, so the app can skip API calls
// it already knows will fail.
export function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return !payload.exp || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

const api = axios.create({
  baseURL: '/api',
});

// Attach the token to every request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Sign-in / sign-up / change-password show their own error messages,
// so a 401 there must NOT sign the user out.
const AUTH_FORM_URLS = ['/auth/login', '/auth/register', '/auth/password'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (status === 401 && !AUTH_FORM_URLS.some((u) => url.endsWith(u))) {
      // Not signed in (or session expired): clear the token and go to the sign-in page.
      clearSession();
      sessionStorage.setItem('authMessage', error.response?.data?.error || 'Please sign in again.');
      if (window.location.pathname !== '/') window.location.href = '/';
    }
    // 403 = signed in but not allowed. The caller shows a message; the user stays signed in.
    return Promise.reject(error);
  }
);

export default api;
