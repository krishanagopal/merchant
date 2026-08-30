import { apiRequest, setStoredTokens, clearStoredTokens, getStoredTokens } from './api';

/**
 * Register new merchant account
 */
export async function register({ phone, name, password }) {
  const res = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: { phone, name, password }
  });

  if (res?.data?.access_token && res?.data?.refresh_token) {
    setStoredTokens(res.data.access_token, res.data.refresh_token);
  }
  return res;
}

/**
 * Login existing merchant account
 */
export async function login({ phone, password }) {
  const res = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { phone, password }
  });

  if (res?.data?.access_token && res?.data?.refresh_token) {
    setStoredTokens(res.data.access_token, res.data.refresh_token);
  }
  return res;
}

/**
 * Get current user & partner profile
 */
export async function getMe() {
  return await apiRequest('/api/v1/auth/me', {
    method: 'GET'
  });
}

/**
 * Logout current merchant session
 */
export async function logout() {
  const { refreshToken } = getStoredTokens();
  try {
    if (refreshToken) {
      await apiRequest('/api/v1/auth/logout', {
        method: 'POST',
        body: { refresh_token: refreshToken }
      });
    }
  } catch (e) {
    // Ignore logout server error and proceed to clear client tokens
  } finally {
    clearStoredTokens();
  }
}
