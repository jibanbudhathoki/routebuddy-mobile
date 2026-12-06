import Constants from "expo-constants";
import { Platform } from "react-native";

import { apiEndpoints } from "../../../shared/api/apiEndpoints";
import { apiRequest } from "../../../shared/api/apiClient";
import type {
  AppReview,
  AppReviewPlatform,
  SubmitAppReviewPayload,
} from "../types/appReview";
import {
  appReviewResponseSchema,
  submitAppReviewPayloadSchema,
} from "../validations/appReview";

export const appReviewService = {
  async submit(payload: SubmitAppReviewPayload): Promise<AppReview> {
    const platform = getReviewPlatform();
    const appVersion = Constants.expoConfig?.version;
    const body = submitAppReviewPayloadSchema.parse({
      ...payload,
      ...(platform ? { platform } : {}),
      ...(appVersion ? { appVersion } : {}),
    });
    const response = await apiRequest<unknown>(
      apiEndpoints.appReview.submitReview,
      {
        method: "POST",
        body,
      },
    );
    return appReviewResponseSchema.parse(response).data;
  },
};

function getReviewPlatform(): AppReviewPlatform | undefined {
  if (
    Platform.OS === "ios" ||
    Platform.OS === "android" ||
    Platform.OS === "web"
  ) {
    return Platform.OS;
  }
  return undefined;
}
