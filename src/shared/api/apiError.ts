import axios from 'axios';

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const terminalRefreshErrorCodes = new Set([
  'INVALID_REFRESH_TOKEN',
  'TOKEN_EXPIRED',
  'USER_DISABLED',
  'USER_NOT_FOUND',
]);

export function getFirebaseRefreshErrorCode(error: unknown): string | undefined {
  if (!axios.isAxiosError(error)) {
    return undefined;
  }

  const payload = error.response?.data;
  if (typeof payload !== 'object' || payload === null || !('error' in payload)) {
    return undefined;
  }

  const firebaseError = payload.error;
  const message =
    typeof firebaseError === 'string'
      ? firebaseError
      : typeof firebaseError === 'object' &&
          firebaseError !== null &&
          'message' in firebaseError &&
          typeof firebaseError.message === 'string'
        ? firebaseError.message
        : undefined;

  return message?.split(':')[0].trim().toUpperCase();
}

export function isTerminalRefreshFailure(error: unknown): boolean {
  if (error instanceof ApiError && error.code === 'SESSION_EXPIRED') {
    return true;
  }

  const code = getFirebaseRefreshErrorCode(error);
  return code !== undefined && terminalRefreshErrorCodes.has(code);
}

export function toRefreshApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError(
        'Refreshing your session timed out. Please try again.',
        408,
        'TIMEOUT',
      );
    }

    if (error.response) {
      return new ApiError(
        getApiMessage(error.response.data, 'Unable to refresh your session.'),
        error.response.status,
        getFirebaseRefreshErrorCode(error) ??
          getApiCode(error.response.data) ??
          error.code,
      );
    }
  }

  return new ApiError(
    'Unable to refresh your session right now. Check your connection and try again.',
    0,
    'NETWORK_ERROR',
  );
}

export function getApiMessage(payload: unknown, fallback: string): string {
  if (typeof payload === 'string' && payload.trim()) {
    return payload;
  }

  if (typeof payload === 'object' && payload !== null) {
    const record = payload as Record<string, unknown>;
    const backendMessages = [
      ...collectMessages(record.message),
      ...collectMessages(record.errors),
    ];

    if (backendMessages.length > 0) {
      return [...new Set(backendMessages)].join('\n');
    }

    const errorValue =
      typeof record.error === 'object' &&
      record.error !== null &&
      'message' in record.error
        ? record.error.message
        : record.error;
    const errorMessages = collectMessages(errorValue);
    if (errorMessages.length > 0) {
      return [...new Set(errorMessages)].join('\n');
    }
  }

  return fallback || 'The request could not be completed.';
}

function collectMessages(value: unknown): string[] {
  if (typeof value === 'string') {
    return value.trim() ? [value] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectMessages);
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap(collectMessages);
  }
  return [];
}

export function getApiCode(payload: unknown): string | undefined {
  if (typeof payload === 'object' && payload !== null && 'code' in payload) {
    const code = payload.code;
    return typeof code === 'string' ? code : undefined;
  }

  return undefined;
}
