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
    const response = await apiRequest<ApiEnvelope<ProfileSummary | null>>(
      apiEndpoints.profile.profileSummary,
      { method: "GET" },
    );
    return response.data;
  },

  async getProfile(): Promise<UserProfile | null> {
    const response = await apiRequest<ApiEnvelope<UserProfile | null>>(
      apiEndpoints.profile.base,
      { method: "GET" },
    );
    return response.data;
  },

  async updateProfile(
    data: UpdateUserProfilePayload,
  ): Promise<UserProfile> {
    const payload = updateUserProfilePayloadSchema.parse(data);
    const response = await apiRequest<ApiEnvelope<UserProfile | null>>(
      apiEndpoints.profile.base,
      { method: "PUT", body: payload },
    );
    const updatedProfile = response.data;
    if (!updatedProfile) {
      throw new Error("The profile update response did not include a profile.");
    }
    return updatedProfile;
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
    return response.data;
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
    return updatedPreferences;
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
