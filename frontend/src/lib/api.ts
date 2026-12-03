import axios from 'axios';

/** All requests go to the same origin; Next.js proxies /api to the backend. */
export const api = axios.create({ baseURL: '/api', withCredentials: true, timeout: 30000 });

type ApiErrorPayload = { message?: string | string[] };

export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (!axios.isAxiosError<ApiErrorPayload>(error)) return fallback;
  if (!error.response) return 'Cannot reach the server. Check your internet connection.';
  const message = error.response.data?.message;
  if (Array.isArray(message)) return message[0] || fallback;
  if (message) return message;
  if (error.response.status === 429) return 'Too many requests — please wait a moment.';
  return fallback;
}

export function isUnauthorized(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401;
}
