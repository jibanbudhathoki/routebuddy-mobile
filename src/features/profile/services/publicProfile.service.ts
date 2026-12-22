import { apiEndpoints } from "../../../constant/url";
import { apiRequest } from "../../../shared/api/apiClient";
import { parsePublicProfile, type ProfileTarget } from "../validations/publicProfile";

export async function getPublicProfile(target: ProfileTarget, signal: AbortSignal) {
  const path = apiEndpoints.users.publicProfile.replace(":uid", encodeURIComponent(target.uid));
  const response = await apiRequest<unknown>(path, {
    method: "GET",
    params: { role: target.role },
    signal,
  });
  return parsePublicProfile(response, target);
}
