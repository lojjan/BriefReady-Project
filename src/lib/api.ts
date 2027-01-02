const DEFAULT_API_BASE_URL = import.meta.env.DEV
  ? 'http://localhost:5000/api'
  : 'https://briefready-backend-indol.vercel.app/api';

function resolveApiBaseUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || DEFAULT_API_BASE_URL).trim().replace(/\/+$/, '');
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
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? ((await response.json()) as unknown)
      : null;

    if (!response.ok) {
      let message = 'Request failed. Please try again.';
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
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Unable to reach the server. Please verify the backend is running and try again.',
    };
  }
}
