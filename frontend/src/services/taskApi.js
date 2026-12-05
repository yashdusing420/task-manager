const BASE_URL = '/api/tasks';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(url, { body, ...options } = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach the server. Check that the backend is running.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.error?.message ?? `Request failed (status ${response.status})`,
      response.status,
      payload?.error?.details,
    );
  }
  return payload;
}

export const taskApi = {
  list: (params, signal) => request(`${BASE_URL}?${new URLSearchParams(params)}`, { signal }),
  get: (id, signal) => request(`${BASE_URL}/${encodeURIComponent(id)}`, { signal }),
  create: (task) => request(BASE_URL, { method: 'POST', body: task }),
  update: (id, task) => request(`${BASE_URL}/${id}`, { method: 'PUT', body: task }),
  remove: (id) => request(`${BASE_URL}/${id}`, { method: 'DELETE' }),
};
