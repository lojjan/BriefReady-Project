const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/+$/,
  ''
);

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
      error: 'Unable to reach the authentication server. Please verify the backend is running and try again.',
    };
  }
}
