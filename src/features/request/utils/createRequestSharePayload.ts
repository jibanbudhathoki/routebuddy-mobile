import { createSharedDetailLink } from "../../../shared/utils/sharedDetailLink";

interface ShareableRequest {
  uid: string;
  origin: string;
  destination: string;
}

export function createRequestSharePayload(request: ShareableRequest) {
  const link = createSharedDetailLink("request", request.uid);
  return {
    message: `Request: ${request.origin} to ${request.destination}.\n${link}`,
    url: link,
  };
}
