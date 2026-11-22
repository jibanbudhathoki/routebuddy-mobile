import type {
  ChatRequestOffer,
  Message,
} from "../types/message.types";

export function findRequestOffer(
  message: Message,
  requestUid: string | undefined,
  offers: ChatRequestOffer[],
): ChatRequestOffer | undefined {
  if (message.type !== "text") return;
  const senderUid =
    message.sender?.uid ??
    (message.senderId && message.senderId !== "me" ? message.senderId : "");

  if (message.requestOffer) {
    const reference = message.requestOffer;
    if (!requestUid || reference.requestUid !== requestUid) return;

    const referencedOffer = offers.find(
      (offer) => offer.uid === reference.offerUid,
    );
    if (referencedOffer) return referencedOffer;

    const matchingOffers = offers.filter(
      (offer) => senderUid && offer.driverUid === senderUid,
    );
    const resolvedOffer = resolveOfferFromMessage(
      message,
      matchingOffers.length > 0 ? matchingOffers : offers,
      reference.proposedLatestBy,
      reference.driverMessage,
    );
    if (resolvedOffer) return resolvedOffer;
    if (matchingOffers.length === 1) return matchingOffers[0];
    if (matchingOffers.length > 1) {
      const nearestOffer = findOfferNearestToMessage(
        matchingOffers,
        message.createdAt,
      );
      if (nearestOffer) return nearestOffer;
    }

    return {
      uid: reference.offerUid,
      driverUid: message.senderId ?? "",
      message: "",
      proposedLatestBy: "",
      status: "sent",
    };
  }

  const messageText = message.text.trimStart().toLowerCase();
  const isOfferNotice =
    messageText.startsWith("delivery offer") ||
    messageText.includes("proposed delivery by:") ||
    messageText.includes("accept this offer");
  if (!isOfferNotice) return;

  const matchingOffers = offers.filter(
    (offer) => senderUid && offer.driverUid === senderUid,
  );
  const resolvedOffer = resolveOfferFromMessage(
    message,
    matchingOffers.length > 0 ? matchingOffers : offers,
  );
  if (resolvedOffer) return resolvedOffer;
  if (matchingOffers.length === 1) return matchingOffers[0];
  if (matchingOffers.length > 1) {
    return findOfferNearestToMessage(matchingOffers, message.createdAt);
  }
}

function resolveOfferFromMessage(
  message: Message,
  candidates: ChatRequestOffer[],
  proposedLatestBy?: string,
  driverMessage?: string,
) {
  const proposedDate =
    proposedLatestBy ??
    message.text.match(/proposed delivery by:\s*([^\r\n]+)/i)?.[1];
  const proposedDateMatches = findOffersByProposedDate(
    candidates,
    proposedDate,
  );
  const matchingCandidates =
    proposedDateMatches.length > 0 ? proposedDateMatches : candidates;
  const expectedMessage =
    driverMessage?.trim() ||
    message.text.match(/driver[’']s message:\s*([^\r\n]+)/i)?.[1];
  if (expectedMessage?.trim()) {
    const normalizedMessage = expectedMessage.trim().toLowerCase();
    const matchingMessages = matchingCandidates.filter(
      (offer) => offer.message.trim().toLowerCase() === normalizedMessage,
    );
    if (matchingMessages.length === 1) return matchingMessages[0];
  }

  return matchingCandidates.length === 1 ? matchingCandidates[0] : undefined;
}

function findOffersByProposedDate(
  offers: ChatRequestOffer[],
  proposedLatestBy?: string,
) {
  if (!proposedLatestBy) return [];
  const proposedTime = Date.parse(proposedLatestBy);
  if (Number.isNaN(proposedTime)) return [];

  return offers.filter((offer) => {
    const offerTime = Date.parse(offer.proposedLatestBy);
    return (
      !Number.isNaN(offerTime) &&
      Math.abs(offerTime - proposedTime) <= 1000
    );
  });
}

function findOfferNearestToMessage(
  offers: ChatRequestOffer[],
  messageCreatedAt: string,
) {
  const messageTime = Date.parse(messageCreatedAt);
  if (Number.isNaN(messageTime)) return;

  let closestOffer: ChatRequestOffer | undefined;
  let closestDifference = Number.POSITIVE_INFINITY;
  let isAmbiguous = false;
  const maxDifferenceMs = 5 * 60 * 1000;

  for (const offer of offers) {
    if (!offer.createdAt) continue;
    const offerTime = Date.parse(offer.createdAt);
    if (Number.isNaN(offerTime)) continue;

    const difference = Math.abs(messageTime - offerTime);
    if (difference > maxDifferenceMs) continue;
    if (difference < closestDifference) {
      closestOffer = offer;
      closestDifference = difference;
      isAmbiguous = false;
    } else if (difference === closestDifference) {
      isAmbiguous = true;
    }
  }

  return isAmbiguous ? undefined : closestOffer;
}
