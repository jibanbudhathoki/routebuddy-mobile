import { apiEndpoints } from "../../../shared/api/apiEndpoints";
import { apiRequest } from "../../../shared/api/apiClient";
import {
  profileApiResponseSchema,
  profilePhotoUploadDataSchema,
  profilePhotoUploadEnvelopeSchema,
  profileSummaryResponseSchema,
  profilePhotoUploadPayloadSchema,
  profileNotificationPreferencesResponseSchema,
  profileNotificationPreferencesSchema,
  updateUserProfilePayloadSchema,
  userProfileSchema,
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
    const response = await apiRequest<unknown>(
      apiEndpoints.profile.profileSummary,
      { method: "GET" },
    );
    const parsed = profileSummaryResponseSchema.parse(response);
    if (!parsed.success) {
      throw new Error(parsed.message || "Failed to load profile summary.");
    }
    return parsed.data;
  },

  async getProfile(): Promise<UserProfile | null> {
    const response = await apiRequest<unknown>(apiEndpoints.profile.base, {
      method: "GET",
    });
    return parseProfileResponse(response);
  },

  async updateProfile(
    data: UpdateUserProfilePayload,
  ): Promise<UserProfile> {
    const payload = updateUserProfilePayloadSchema.parse(data);
    const response = await apiRequest<unknown>(apiEndpoints.profile.base, {
      method: "PUT",
      body: payload,
    });
    const updatedProfile = parseProfileResponse(response);
    if (!updatedProfile) {
      throw new Error("The profile update response did not include a profile.");
    }
    return updatedProfile;
  },

  async getNotificationPreferences(): Promise<
    ProfileNotificationPreferences | null
  > {
    const response = await apiRequest<unknown>(
      apiEndpoints.profile.getNotificationPreferences,
      { method: "GET" },
    );
    return parseNotificationPreferencesResponse(response);
  },

  async updateNotificationPreferences(
    preferences: ProfileNotificationPreferences,
  ): Promise<ProfileNotificationPreferences> {
    const payload = profileNotificationPreferencesSchema.parse(preferences);
    const response = await apiRequest<unknown>(
      apiEndpoints.profile.updateNotificationPreferences,
      { method: "PATCH", body: payload },
    );
    const updatedPreferences = parseNotificationPreferencesResponse(response);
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

function parseProfileResponse(response: unknown): UserProfile | null {
  const parsedResponse = profileApiResponseSchema.parse(response);
  if (!parsedResponse.success) {
    throw new Error(parsedResponse.message || "The profile request failed.");
  }
  if (parsedResponse.data === null) {
    return null;
  }
  return userProfileSchema.parse(parsedResponse.data);
}

function parseNotificationPreferencesResponse(
  response: unknown,
): ProfileNotificationPreferences | null {
  const parsedResponse =
    profileNotificationPreferencesResponseSchema.parse(response);
  if (!parsedResponse.success) {
    throw new Error(
      parsedResponse.message || "The notification preferences request failed.",
    );
  }
  if (parsedResponse.data === null) {
    return null;
  }
  return profileNotificationPreferencesSchema.parse(parsedResponse.data);
}
