import { auth } from '../firebase';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

let config: Promise<{ demo: boolean }> | undefined;
export const getConfig = () => (config ??= api<{ demo: boolean }>('/api/config'));

export async function api<T>(url: string, options: { method?: string; body?: unknown; admin?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.admin) {
    const token = (await getConfig()).demo ? 'demo' : await auth.currentUser?.getIdToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    method: options.method ?? 'GET', headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const data = res.status === 204 ? undefined : await res.json().catch(() => ({ error: 'The server did not answer properly' }));
  if (!res.ok) throw new ApiError(data?.error ?? 'Request failed', res.status);
  return data as T;
}

/** Asks the server whether this visitor is an admin; the server decides again on every admin request. */
export const checkAdmin = () => api('/api/admin/orders', { admin: true }).then(() => true, () => false);
