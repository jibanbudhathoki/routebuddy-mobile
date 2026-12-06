import { ApiError, apiRequest } from '../../../shared/api/apiClient';
import { apiEndpoints } from '../../../shared/api/apiEndpoints';

type LogoutResponse = {
  success: boolean;
  message: string;
  data: Record<string, never>;
};

export function isRetryableLogoutError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 0 || error.status === 408 || error.status === 503)
  );
}

export async function sendLogoutRequest(
  accessToken: string,
  deviceToken: string | null,
): Promise<void> {
  const token = deviceToken?.trim();
  const response = await apiRequest<LogoutResponse>(apiEndpoints.auth.logout, {
    body: token ? { deviceToken: token } : {},
    headers: { Authorization: `Bearer ${accessToken}` },
    method: 'POST',
  });

  if (!response.success) {
    throw new Error(response.message || 'Unable to log out on the server.');
  }
}
