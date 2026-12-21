import { apiEndpoints } from "../../../constant/url";
import { apiRequest } from "../../../shared/api/apiClient";
import {
  profilePhotoUploadDataSchema,
  profilePhotoUploadEnvelopeSchema,
  profilePhotoUploadPayloadSchema,
  profileNotificationPreferencesSchema,
  updateUserProfilePayloadSchema,
} from "../validations/profile";
import type {
  ProfilePhotoFile,
  ProfilePhotoUploadResponse,
  ProfileNotificationPreferences,
  ProfileSummary,
  UpdateUserProfilePayload,
  UserProfile,
} from "../types/profile";

export type {
  ProfilePhotoFile,
  ProfilePhotoUploadResponse,
  ProfileNotificationPreferences,
  ProfileSummary,
  UpdateUserProfilePayload,
  UserProfile,
} from "../types/profile";

export const profileService = {
  async getProfileSummary(): Promise<ProfileSummary | null> {
    const response = await apiRequest<
      ApiEnvelope<(Omit<ProfileSummary, "rating"> & { rating?: unknown }) | null>
    >(
      apiEndpoints.profile.profileSummary,
      { method: "GET" },
    );
    if (!response.data) return null;
    return {
      ...response.data,
      rating: normalizeRating(response.data.rating) ?? 0,
    };
  },

  async getProfile(): Promise<UserProfile | null> {
    const response = await apiRequest<ApiEnvelope<ApiUserProfile | null>>(
      apiEndpoints.profile.base,
      { method: "GET" },
    );
    return response.data ? normalizeUserProfile(response.data) : null;
  },

  async updateProfile(
    data: UpdateUserProfilePayload,
  ): Promise<UserProfile> {
    const payload = updateUserProfilePayloadSchema.parse(data);
    const response = await apiRequest<ApiEnvelope<ApiUserProfile | null>>(
      apiEndpoints.profile.base,
      { method: "PUT", body: payload },
    );
    if (!response.data) {
      throw new Error("The profile update response did not include a profile.");
    }
    return normalizeUserProfile(response.data);
  },

  async getNotificationPreferences(): Promise<
    ProfileNotificationPreferences | null
  > {
    const response = await apiRequest<
      ApiEnvelope<ProfileNotificationPreferences | null>
    >(
      apiEndpoints.profile.getNotificationPreferences,
      { method: "GET" },
    );
    return response.data
      ? profileNotificationPreferencesSchema.parse(response.data)
      : null;
  },

  async updateNotificationPreferences(
    preferences: ProfileNotificationPreferences,
  ): Promise<ProfileNotificationPreferences> {
    const payload = profileNotificationPreferencesSchema.parse(preferences);
    const response = await apiRequest<
      ApiEnvelope<ProfileNotificationPreferences | null>
    >(
      apiEndpoints.profile.updateNotificationPreferences,
      { method: "PATCH", body: payload },
    );
    const updatedPreferences = response.data;
    if (!updatedPreferences) {
      throw new Error(
        "The notification preferences response did not include preferences.",
      );
    }
    return profileNotificationPreferencesSchema.parse(updatedPreferences);
  },

  async uploadProfilePhoto(
    file: ProfilePhotoFile,
  ): Promise<ProfilePhotoUploadResponse> {
    const formData = new FormData();
    formData.append(
      "file",
      {
        uri: file.uri,
        name: file.fileName,
        type: file.mimeType,
      } as unknown as Blob,
    );

    const response = await apiRequest<unknown>(
      `${apiEndpoints.media.upload}?folder=profiles`,
      {
        method: "POST",
        body: formData,
        timeoutMs: 120_000,
      },
    );
    const directResponse =
      profilePhotoUploadPayloadSchema.safeParse(response);
    if (directResponse.success) return directResponse.data;

    const envelopeResponse = profilePhotoUploadEnvelopeSchema.parse(response);
    if (!envelopeResponse.success) {
      throw new Error(
        envelopeResponse.message || "The profile photo upload failed.",
      );
    }
    const uploadData = profilePhotoUploadDataSchema.parse(
      envelopeResponse.data,
    );
    return {
      ...uploadData,
      message: envelopeResponse.message,
    };
  },
};

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data: T;
}

type ApiUserProfile = Omit<UserProfile, "rating"> & { rating?: unknown };

function normalizeUserProfile(profile: ApiUserProfile): UserProfile {
  return {
    ...profile,
    rating: normalizeRating(profile.rating),
  };
}

function normalizeRating(value: unknown): number | null {
  if (value == null || value === "") return null;
  const rating = typeof value === "number" ? value : Number(value);
  return Number.isFinite(rating) ? rating : null;
}
