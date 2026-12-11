import { z } from "zod";

import type {
  CommunitySubmission,
  SubmitCommunityPayload,
} from "../types/community";

const communityTypeSchema = z.string().trim().min(1);

export const submitCommunityPayloadSchema: z.ZodType<SubmitCommunityPayload> =
  z.object({
    name: z.string().trim().min(2).max(100),
    provinceUid: z.string().trim().min(1),
    cityUid: z.string().trim().min(1),
    description: z.string().trim().max(120).optional(),
    type: communityTypeSchema.optional(),
  });

export const communitySubmissionSchema: z.ZodType<CommunitySubmission> =
  z.object({
    uid: z.string().min(1),
    slug: z.string(),
    name: z.string(),
    status: z.literal("pending"),
    type: communityTypeSchema,
  });

export const communitySubmissionEnvelopeSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.unknown(),
});

export const joinCommunityResponseSchema = z.object({
  message: z.string(),
});
