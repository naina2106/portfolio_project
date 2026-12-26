const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
export const PORTFOLIO_URL = (import.meta.env.VITE_PORTFOLIO_URL || 'http://localhost:3000').replace(/\/+$/, '');

const STORAGE_KEYS = {
  accessToken: 'cms_access_token',
  refreshToken: 'cms_refresh_token',
  user: 'cms_user',
};

export function getStoredSession() {
  try {
    const accessToken = localStorage.getItem(STORAGE_KEYS.accessToken);
    const refreshToken = localStorage.getItem(STORAGE_KEYS.refreshToken);
    const userRaw = localStorage.getItem(STORAGE_KEYS.user);
    return {
      accessToken,
      refreshToken,
      user: userRaw ? JSON.parse(userRaw) : null,
    };
  } catch {
    return { accessToken: null, refreshToken: null, user: null };
  }
}

export function setStoredSession({ accessToken, refreshToken, user }) {
  if (accessToken) localStorage.setItem(STORAGE_KEYS.accessToken, accessToken);
  if (refreshToken) localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken);
  if (user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

export function clearStoredSession() {
  localStorage.removeItem(STORAGE_KEYS.accessToken);
  localStorage.removeItem(STORAGE_KEYS.refreshToken);
  localStorage.removeItem(STORAGE_KEYS.user);
}

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  const { refreshToken } = getStoredSession();
  if (!refreshToken) return null;

  refreshPromise = fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) {
        clearStoredSession();
        return null;
      }
      const data = await res.json();
      setStoredSession(data);
      return data.accessToken;
    })
    .catch(() => null)
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export async function apiFetch(endpoint, options = {}) {
  const { accessToken } = getStoredSession();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(options.headers || {}),
  };

  let res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
          ...headers,
          Authorization: `Bearer ${newToken}`,
        },
      });
    } else {
      window.dispatchEvent(new Event('cms:unauthorized'));
    }
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && data.error) ||
      (data && typeof data === 'object' && data.details?.[0]?.message) ||
      `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.details = data?.details;
    throw error;
  }

  return data;
}

export async function uploadImage(file, altText = '') {
  const formData = new FormData();
  formData.append('image', file);
  if (altText) formData.append('alt_text', altText);
  return apiFetch('/upload/image', {
    method: 'POST',
    body: formData,
  });
}
