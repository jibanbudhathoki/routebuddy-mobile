import { ApiError, apiRequest } from '../../../shared/api/apiClient';
import { getApiMessage } from '../../../shared/api/apiError';
import { apiEndpoints } from '../../../shared/api/apiEndpoints';
import {
  getAuthSession,
  saveAuthSession,
  signOutFirebaseUser,
} from './authStorage';
import { deviceTokenStorage } from '../../../shared/storage/deviceTokenStorage';
import {
  isRetryableLogoutError,
  sendLogoutRequest,
} from './logoutApi';
import { queueLogoutRetry } from './logoutRetry';
import type {
  AuthResponse,
  GoogleSessionRequest,
  LoginRequest,
  ResetPasswordRequest,
  SignUpRequest,
  VerifyEmailRequest,
} from '../types/auth';
import {
  forgotPasswordEmailSchema,
  authMessageResponseSchema,
  googleSessionResponseSchema,
  signUpResponseSchema,
} from '../validations/auth';

type AuthMessageResponse = {
  success: boolean;
  message: string;
  data: Record<string, never>;
};

export const authService = {
  async signUp(request: SignUpRequest) {
    const response = await apiRequest<unknown>(
      apiEndpoints.auth.register,
      {
        body: request,
        method: 'POST',
        skipAuth: true,
      },
    );

    if (
      typeof response === 'object' &&
      response !== null &&
      'success' in response &&
      response.success === false
    ) {
      throw new Error(
        getApiMessage(response, 'Unable to create your account.'),
      );
    }

    const parsedResponse = signUpResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ||
          'The account creation response was invalid.',
      );
    }

    if (!parsedResponse.data.success) {
      throw new Error(
        getApiMessage(response, 'Unable to create your account.'),
      );
    }

    return parsedResponse.data;
  },

  async verifyEmail(request: VerifyEmailRequest) {
    const response = await apiRequest<AuthMessageResponse>(
      apiEndpoints.auth.verifyEmail,
      {
        body: request,
        method: 'POST',
        skipAuth: true,
      },
    );

    if (!response.success) {
      throw new Error(response.message || 'Unable to verify your email.');
    }

    return response;
  },

  async resendEmailVerification(email: string) {
    const validatedEmail = forgotPasswordEmailSchema.parse(email);
    const response = await apiRequest<unknown>(
      apiEndpoints.auth.resendEmailVerification,
      {
        body: { email: validatedEmail },
        method: 'POST',
        skipAuth: true,
      },
    );

    const parsedResponse = authMessageResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ||
          'The resend verification response was invalid.',
      );
    }

    if (!parsedResponse.data.success) {
      throw new Error(
        parsedResponse.data.message || 'Unable to resend the verification code.',
      );
    }

    return parsedResponse.data;
  },

  async forgotPassword(email: string) {
    const validatedEmail = forgotPasswordEmailSchema.parse(email);
    const response = await apiRequest<AuthMessageResponse>(
      apiEndpoints.auth.forgotPassword,
      {
        body: { email: validatedEmail },
        method: 'POST',
        skipAuth: true,
      },
    );

    if (!response.success) {
      throw new Error(response.message || 'Unable to send the reset code.');
    }

    return response;
  },

  async resetPassword(request: ResetPasswordRequest) {
    const response = await apiRequest<AuthMessageResponse>(
      apiEndpoints.auth.resetPassword,
      {
        body: request,
        method: 'POST',
        skipAuth: true,
      },
    );

    if (!response.success) {
      throw new Error(response.message || 'Unable to reset your password.');
    }

    return response;
  },

  async logIn(request: LoginRequest) {
    await signOutFirebaseUser();
    const response = await apiRequest<any>(apiEndpoints.auth.login, {
      body: request,
      method: 'POST',
      skipAuth: true,
    });

    const payload = response.data || response;
    const authSession: AuthResponse = {
      accessToken: payload.idToken || payload.accessToken,
      refreshToken: payload.refreshToken,
      user: payload.user ? {
        id: payload.user.uid || payload.user.id,
        fullName: payload.user.displayName || payload.user.fullName,
        email: payload.user.email,
      } : { id: '0', fullName: 'Unknown', email: '' },
    };

    await saveAuthSession(authSession);
    return authSession;
  },

  async createGoogleSession(
    request: GoogleSessionRequest,
    googleUser: AuthResponse['user'],
  ) {
    const response = await apiRequest<unknown>(apiEndpoints.auth.session, {
      body: request,
      method: 'POST',
      skipAuth: true,
    });

    const parsedResponse = googleSessionResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ||
          'The Google session response was invalid.',
      );
    }

    if (!parsedResponse.data.success) {
      throw new Error(
        parsedResponse.data.message || 'Unable to sign in with Google.',
      );
    }

    const user = parsedResponse.data.data?.user;
    if (!user) {
      throw new Error('The Google session response did not include a user.');
    }

    const authSession: AuthResponse = {
      accessToken: request.idToken,
      user: {
        id: user.uid,
        fullName: user.displayName ?? googleUser.fullName,
        email: user.email ?? googleUser.email,
      },
    };

    await saveAuthSession(authSession);
    return authSession;
  },

  async logOut(): Promise<void> {
    const session = await getAuthSession();
    if (!session?.accessToken) {
      return;
    }

    let deviceToken: string | null = null;
    try {
      deviceToken = await deviceTokenStorage.get();
    } catch (error) {
      console.warn('Could not read the device token for logout:', error);
    }

    try {
      await sendLogoutRequest(session.accessToken, deviceToken);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return;
      }

      if (isRetryableLogoutError(error)) {
        try {
          await queueLogoutRetry(
            session.accessToken,
            deviceToken,
            session.user.id,
          );
        } catch (retryError) {
          console.warn('Could not persist a pending logout retry:', retryError);
        }
        return;
      }

      console.warn('Backend logout error (revoking sessions):', error);
    }
  },
};