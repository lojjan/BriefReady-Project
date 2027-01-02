const PROD_BACKEND_ORIGIN = 'https://briefready-backend-indol.vercel.app';

function resolveApiBaseUrl(rawUrl?: string): string {
  if (import.meta.env.DEV) {
    const trimmed = (rawUrl || 'http://localhost:5000/api').trim().replace(/\/+$/, '');
    return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
  }

  // In production on Vercel, route requests same-origin through /api/* rewrite
  // so cookies are first-party and cross-origin CORS/blocker failures are avoided.
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === PROD_BACKEND_ORIGIN || trimmed === `${PROD_BACKEND_ORIGIN}/api`) {
    return '/api';
  }
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_URL);

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

interface ErrorResponseBody {
  message?: string;
  errors?: Record<string, string[] | undefined>;
}

/**
 * Shared fetch wrapper for the BriefReady backend API.
 * Always sends credentials so HTTP-only JWT authentication cookies work across origins.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResult<T>> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const method = (options.method || 'GET').toUpperCase();
  const url = `${API_BASE_URL}${normalizedPath}`;
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network error';
    console.error(`[BriefReady API] ${method} ${url} failed:`, detail);
    return {
      ok: false,
      status: 0,
      error:
        'Unable to reach the server. Check your internet connection or browser blockers and try again.',
    };
  }

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Malformed JSON';
      console.error(
        `[BriefReady API] ${method} ${url} returned invalid JSON (HTTP ${response.status}):`,
        detail
      );
      return {
        ok: false,
        status: response.status,
        error: `Received an invalid response from the server (HTTP ${response.status}). Please try again.`,
      };
    }
  }

  if (!response.ok) {
    let message = `Request failed (HTTP ${response.status}). Please try again.`;
    if (payload && typeof payload === 'object') {
      const errBody = payload as ErrorResponseBody;
      if (typeof errBody.message === 'string' && errBody.message.trim()) {
        message = errBody.message;
      }
    }
    return {
      ok: false,
      status: response.status,
      error: message,
    };
  }

  return {
    ok: true,
    status: response.status,
    data: (payload ?? undefined) as T,
  };
}
