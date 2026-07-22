// src/lib/api.ts

// Fallback to http://localhost:8000 if VITE_API_BASE_URL isn't set in .env
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Utility to read cookies in client JS
function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  // Prepend backend origin if relative path passed
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  const headers = new Headers(options.headers || {});

  // Attach CSRF Token for state-changing requests
  if (options.method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method.toUpperCase())) {
    // 🟢 Checks cookie first, falls back to sessionStorage for cross-domain support
    const csrfToken = getCookie('csrf_token') || sessionStorage.getItem('csrf_token');
    if (csrfToken) {
      headers.set('X-CSRF-Token', csrfToken);
    }
  }

  // Forces browser to send & save HttpOnly cookies with every request
  const updatedOptions: RequestInit = {
    ...options,
    headers,
    credentials: 'include',
  };

  const response = await fetch(url, updatedOptions);

  if (response.status === 401) {
    // Session expired or invalidated
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
  }

  return response;
}
