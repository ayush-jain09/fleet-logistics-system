
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

function getAuthToken(): string | null {
	try {
		return localStorage.getItem('ff_token');
	} catch {
		return null;
	}
}

type ReqOpts = {
	noAuth?: boolean;
	headers?: Record<string, string>;
	signal?: AbortSignal;
};

async function request<T = any>(
	path: string,
	{ method = 'GET', body, noAuth, headers, signal }: ReqOpts & { method?: string; body?: any } = {}
): Promise<T> {
	const url = path.startsWith('http') ? path : `${API_BASE}${path}`;

	const init: RequestInit = {
		method,
		headers: {
			'Content-Type': 'application/json',
			...(headers || {}),
		},
		signal,
	};

	if (body !== undefined && body !== null) {
		init.body = JSON.stringify(body);
	}

	if (!noAuth) {
		const token = getAuthToken();
		if (token) {
			// @ts-ignore
			init.headers = { ...(init.headers as Record<string, string>), Authorization: `Bearer ${token}` };
		}
	}

	const res = await fetch(url, init);
	const contentType = res.headers.get('content-type') || '';
	const text = await res.text();
	const data = contentType.includes('application/json') && text ? JSON.parse(text) : text;

	if (!res.ok) {
		const err: any = new Error((data && (data as any).message) || res.statusText);
		err.status = res.status;
		err.data = data;
		throw err;
	}

	return data as T;
}

export const api = {
	get: <T = any>(path: string, opts?: ReqOpts) => request<T>(path, { ...(opts || {}), method: 'GET' }),
	post: <T = any>(path: string, body?: any, opts?: ReqOpts) => request<T>(path, { ...(opts || {}), method: 'POST', body }),
	put: <T = any>(path: string, body?: any, opts?: ReqOpts) => request<T>(path, { ...(opts || {}), method: 'PUT', body }),
	del: <T = any>(path: string, opts?: ReqOpts) => request<T>(path, { ...(opts || {}), method: 'DELETE' }),
};

export default api;
