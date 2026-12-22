import { z } from "zod";

const uid = z.string().trim().min(1).refine(value => value !== "." && value !== "..");
export const profileTargetSchema = z.object({
  uid,
  role: z.enum(["driver", "requester"]),
});

export type ProfileTarget = z.infer<typeof profileTargetSchema>;

const text = z.string().trim().nullish();
const count = z.number().int().nonnegative();
const common = z.object({
  uid: uid.optional(),
  displayName: z.string().trim().min(1),
  photoUrl: text,
  homeTown: text,
  memberSince: text,
  communityName: text,
  location: z.object({ city: text, province: text, provinceCode: text }).nullish(),
  contact: z.object({ phone: text, email: text }).nullish(),
  isMe: z.boolean().optional(),
});

const profileSchema = z.discriminatedUnion("role", [
  common.extend({
    role: z.literal("driver"),
    driver: z.object({
      rating: z.number().nonnegative().nullish(),
      ratingCount: count,
      totalTrips: count,
      completedTrips: count,
      completedDeliveries: count,
    }),
  }),
  common.extend({
    role: z.literal("requester"),
    requester: z.object({ totalRequests: count, completedRequests: count }),
  }),
]);

export type PublicProfile = z.infer<typeof profileSchema>;

export function parsePublicProfile(response: unknown, target: ProfileTarget) {
  if (!response || typeof response !== "object" ||
      ("success" in response && response.success === false)) {
    throw new Error("This profile is unavailable.");
  }
  const body = "data" in response ? response.data : response;
  // The driver response can omit both role and uid.
  const result = profileSchema.safeParse(
    body && typeof body === "object" ? { role: target.role, ...body } : body,
  );
  if (
    !result.success ||
    result.data.role !== target.role ||
    (result.data.uid && result.data.uid !== target.uid)
  ) {
    throw new Error("The server returned an unexpected profile.");
  }
  return result.data;
}
