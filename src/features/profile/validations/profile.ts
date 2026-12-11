import { z } from "zod";

import type {
  ProfilePhotoUploadResponse,
  UpdateUserProfilePayload,
  ProfileNotificationPreferences,
} from "../types/profile";

export const personalInfoSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(100, "Full name must be 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number must be 20 characters or fewer."),
  cityUid: z.string(),
  homeTown: z
    .string()
    .trim()
    .max(100, "Hometown must be 100 characters or fewer."),
});

export const profileNotificationPreferencesSchema: z.ZodType<ProfileNotificationPreferences> =
  z.object({
    pushNewTripRequests: z.boolean(),
    pushNewMessages: z.boolean(),
    pushTripUpdates: z.boolean(),
    pushPaymentsEscrow: z.boolean(),
    pushCommunityAnnouncements: z.boolean(),
    emailNotifications: z.boolean(),
    notificationSound: z.boolean(),
  });

export const updateUserProfilePayloadSchema: z.ZodType<UpdateUserProfilePayload> =
  z.object({
    displayName: z.string().trim().min(1).max(100).optional(),
    photoUrl: z.string().max(500).nullable().optional(),
    photoKey: z.string().max(500).nullable().optional(),
    phone: z.string().max(20).nullable().optional(),
    city: z.string().max(100).nullable().optional(),
    homeTown: z.string().max(100).nullable().optional(),
    rating: z.number().min(0).max(5).nullable().optional(),
    defaultAddressUid: z.string().optional(),
  });

export const profilePhotoUploadDataSchema = z.object({
    mediaKey: z.string().min(1),
    mediaUrl: z.string().url(),
    photoKey: z.string().min(1),
    photoUrl: z.string().url(),
    mediaType: z.literal("image"),
  });

export const profilePhotoUploadPayloadSchema: z.ZodType<ProfilePhotoUploadResponse> =
  profilePhotoUploadDataSchema.extend({
    message: z.string(),
  });

export const profilePhotoUploadEnvelopeSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.unknown(),
});
