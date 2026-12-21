import axios, { type AxiosRequestConfig } from 'axios';
import {
  ApiError,
  getApiCode,
  getApiMessage,
  isTerminalRefreshFailure,
  toRefreshApiError,
} from './apiError';

export { ApiError } from './apiError';

declare module 'axios' {
  export interface AxiosRequestConfig<D = any> {
    skipAuth?: boolean;
  }
}

type ApiRequestOptions = Omit<AxiosRequestConfig, 'baseURL' | 'data' | 'headers' | 'timeout' | 'url'> & {
  body?: unknown;
  headers?: Record<string, string | boolean | null>;
  timeoutMs?: number;
};

export interface ApiAuthSession {
  refreshToken?: string | null;
  persistTokens: (
    accessToken: string,
    refreshToken?: string | null,
  ) => Promise<void>;
}

export interface ApiAuthDependencies {
  getAccessToken: () => Promise<string | null>;
  getSession: () => Promise<ApiAuthSession | null>;
  getFirebaseIdToken: (forceRefresh: boolean) => Promise<string | null>;
  clearAuthSession: () => Promise<void>;
  onSessionExpired: () => void;
}

let authDependencies: ApiAuthDependencies | null = null;

export function configureApiAuth(dependencies: ApiAuthDependencies): void {
  authDependencies = dependencies;
}

const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
const defaultTimeoutMs = 15_000;

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = config.skipAuth
    ? null
    : await authDependencies?.getAccessToken();
  if (!config.skipAuth && token && config.headers && !config.headers.get('Authorization')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
type FailedRequest = {
  resolve: (value: string | null) => void;
  reject: (reason: unknown) => void;
};

let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const auth = authDependencies;
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/logout') ||
      originalRequest?.url?.includes('/auth/sign-in') ||
      originalRequest?.url?.includes('/auth/session') ||
      originalRequest?.url?.includes('/auth/delete-account');

    if (
      error.response?.status === 401 &&
      originalRequest &&
      auth &&
      !originalRequest?.skipAuth &&
      !originalRequest?._retry &&
      !isAuthRoute
    ) {
      if (isRefreshing) {
        return new Promise<string | null>(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const session = await auth.getSession();
        if (!session) {
          throw new ApiError(
            'Your session has expired. Please log in again.',
            401,
            'SESSION_EXPIRED',
          );
        }

        let newAccessToken: string;
        let newRefreshToken = session.refreshToken;
        if (session.refreshToken) {
          const googleServices = require('../../../google-services.json');
          const apiKey = googleServices.client[0].api_key[0].current_key;

          if (!apiKey) {
            throw new Error("Could not find API key in google-services.json");
          }

          const refreshResponse = await axios.post<{
            id_token?: unknown;
            refresh_token?: unknown;
          }>(
            `https://securetoken.googleapis.com/v1/token?key=${apiKey}`,
            `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refreshToken)}`,
            {
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
              },
              timeout: defaultTimeoutMs,
            },
          );

          const refreshTokenResponse = refreshResponse.data.refresh_token;
          const accessTokenResponse = refreshResponse.data.id_token;
          if (
            typeof accessTokenResponse !== 'string' ||
            !accessTokenResponse ||
            typeof refreshTokenResponse !== 'string' ||
            !refreshTokenResponse
          ) {
            throw new ApiError(
              'The authentication service returned an invalid refresh response.',
              502,
              'INVALID_REFRESH_RESPONSE',
            );
          }
          newAccessToken = accessTokenResponse;
          newRefreshToken = refreshTokenResponse;
        } else {
          const firebaseIdToken = await auth.getFirebaseIdToken(true);
          if (!firebaseIdToken) {
            throw new ApiError(
              'Your session has expired. Please log in again.',
              401,
              'SESSION_EXPIRED',
            );
          }
          newAccessToken = firebaseIdToken;
        }

        await session.persistTokens(newAccessToken, newRefreshToken);

        processQueue(null, newAccessToken);
        
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        const refreshApiError = toRefreshApiError(refreshError);
        processQueue(refreshApiError, null);

        if (isTerminalRefreshFailure(refreshError)) {
          try {
            await auth.clearAuthSession();
          } finally {
            auth.onSessionExpired();
          }

          return Promise.reject(
            new ApiError(
              'Your session has expired. Please log in again.',
              401,
              'SESSION_EXPIRED',
            ),
          );
        }

        return Promise.reject(refreshApiError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new ApiError(
      'The API URL is not configured. Add EXPO_PUBLIC_API_URL to your environment.',
      0,
      'API_NOT_CONFIGURED',
    );
  }

  try {
    const { body, headers, timeoutMs, ...requestOptions } = options;
    const requestHeaders = { ...(headers || {}) };
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      requestHeaders['Content-Type'] = false;
    }
    const response = await apiClient.request<T>({
      ...requestOptions,
      data: body,
      headers: requestHeaders,
      method: requestOptions.method ?? 'GET',
      timeout: timeoutMs ?? defaultTimeoutMs,
      url: path,
    });

    if (
      typeof response.data === 'object' &&
      response.data !== null &&
      'success' in response.data &&
      response.data.success === false
    ) {
      throw new ApiError(
        getApiMessage(response.data, response.statusText),
        response.status,
        getApiCode(response.data),
        response.data,
      );
    }

    return response.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      const payload = error.response?.data;

      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        throw new ApiError(
          'The request timed out. Please try again.',
          408,
          'TIMEOUT',
          error,
        );
      }

      if (error.response) {
        throw new ApiError(
          getApiMessage(payload, error.response.statusText),
          error.response.status,
          getApiCode(payload) ?? error.code,
          payload,
        );
      }
    }

    throw new ApiError(
      'Unable to connect to the service. Check your connection and try again.',
      0,
      'NETWORK_ERROR',
      error,
    );
  }
}
