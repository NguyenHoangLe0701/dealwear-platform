import { csrfHeaders } from './csrf';

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * fetch() wrapper: credentials + CSRF header for state-changing requests.
 */
export async function apiFetch(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = MUTATING.has(method)
    ? csrfHeaders(options.headers || {})
    : (options.headers || {});

  return fetch(url, {
    ...options,
    method,
    headers,
    credentials: options.credentials ?? 'include',
  });
}
