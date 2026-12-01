import { isAxiosError } from 'axios';

export function formErrorMessage(error: unknown, fallback: string): string {
  const response = isAxiosError(error) ? error.response : undefined;
  if (!response || response.status >= 500) return fallback;

  const message =
    response.data?.message ??
    response.data?.error?.message ??
    response.data?.detail;
  return typeof message === 'string' && message.trim() ? message : fallback;
}
