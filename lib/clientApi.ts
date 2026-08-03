export class ClientApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ClientApiError';
  }
}

export async function fetchJson<T>(
  url: string,
  options: RequestInit = {},
  accessToken?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(url, { ...options, headers, cache: 'no-store' });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    throw new ClientApiError(response.status, typeof data.error === 'string' ? data.error : 'The request failed.');
  }
  return data as T;
}
