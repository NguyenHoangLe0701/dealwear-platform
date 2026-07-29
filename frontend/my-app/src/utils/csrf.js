/**
 * Read Spring Security CSRF cookie (XSRF-TOKEN) for mutating API requests.
 */
export function getCsrfToken() {
  const match = /(?:^|;\s*)XSRF-TOKEN=([^;]+)/.exec(document.cookie);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Headers to attach on POST/PUT/PATCH/DELETE when using fetch().
 */
export function csrfHeaders(existingHeaders = {}) {
  const token = getCsrfToken();
  if (!token) {
    return existingHeaders;
  }
  return { ...existingHeaders, 'X-XSRF-TOKEN': token };
}
