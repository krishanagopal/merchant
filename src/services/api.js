// Centralized API Client Service for BuyQK Merchant Application

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://buyqk-merchant-api.onrender.com').replace(/\/+$/, '');

/**
 * Get stored auth tokens from localStorage
 */
export const getStoredTokens = () => {
  return {
    accessToken: localStorage.getItem('access_token'),
    refreshToken: localStorage.getItem('refresh_token')
  };
};

/**
 * Save auth tokens to localStorage
 */
export const setStoredTokens = (accessToken, refreshToken) => {
  if (accessToken) localStorage.setItem('access_token', accessToken);
  if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
};

/**
 * Clear stored auth tokens from localStorage
 */
export const clearStoredTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

let isRefreshing = false;
let refreshSubscribers = [];

const onRefreshed = (token) => {
  refreshSubscribers.map((cb) => cb(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb) => {
  refreshSubscribers.push(cb);
};

/**
 * Core fetch wrapper with auto Authorization header, envelope parsing, and single-retry 401 token refresh
 */
export async function apiRequest(endpoint, options = {}, isRetry = false) {
  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const { accessToken, refreshToken } = getStoredTokens();

  const headers = { ...options.headers };

  // Attach Bearer token if present and not explicitly unauthenticated route
  const isPublicAuthRoute = endpoint.includes('/auth/login') || endpoint.includes('/auth/register') || endpoint.includes('/auth/refresh') || endpoint.includes('/auth/logout') || endpoint.includes('/healthz');

  if (accessToken && !isPublicAuthRoute) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  // Handle FormData vs JSON content type
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers['Content-Type'] && options.body && typeof options.body === 'object') {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type');
    let data = null;

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { success: response.ok, message: text };
    }

    // Handle 401 Unauthorized with token refresh mechanism (if not already retrying or on refresh endpoint itself)
    if (response.status === 401 && !isRetry && !endpoint.includes('/auth/refresh') && !isPublicAuthRoute) {
      if (!refreshToken) {
        clearStoredTokens();
        throw new Error(data?.error?.message || data?.message || 'Authentication session expired. Please log in again.');
      }

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshRes = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refreshToken })
          });
          const refreshData = await refreshRes.json();

          if (refreshRes.ok && refreshData?.success && refreshData?.data?.access_token) {
            const newAccess = refreshData.data.access_token;
            const newRefresh = refreshData.data.refresh_token || refreshToken;
            setStoredTokens(newAccess, newRefresh);
            isRefreshing = false;
            onRefreshed(newAccess);
          } else {
            isRefreshing = false;
            clearStoredTokens();
            throw new Error(refreshData?.error?.message || 'Session expired. Please log in again.');
          }
        } catch (err) {
          isRefreshing = false;
          clearStoredTokens();
          throw err;
        }
      }

      // Wait for ongoing refresh to complete, then retry original request
      return new Promise((resolve, reject) => {
        addRefreshSubscriber(async () => {
          try {
            const retryRes = await apiRequest(endpoint, options, true);
            resolve(retryRes);
          } catch (retryErr) {
            reject(retryErr);
          }
        });
      });
    }

    // Response evaluation according to BuyQK API envelope format { success, data, error, message }
    if (!response.ok || (data && data.success === false)) {
      const errMsg = data?.error?.message || data?.message || `API error (${response.status})`;
      const err = new Error(errMsg);
      err.status = response.status;
      err.code = data?.error?.code;
      err.details = data?.error?.details || [];
      throw err;
    }

    return data;
  } catch (error) {
    if (error && error.name === 'TypeError' && String(error.message).includes('fetch')) {
      throw new Error('Network connection error. Please refresh the page and try again.');
    }
    throw error;
  }
}
