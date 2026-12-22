import { useQueryClient } from "@tanstack/react-query";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef } from "react";
import { useToast } from "../../../shared/components/ToastProvider";
import { getAuthSession } from "../../auth/services/authStorage";
import { messageService } from "../../messages/services/messageService";
import { messageKeys } from "../../messages/hooks/useMessages";
import type { InboxMessage } from "../../messages/types/message.types";
import { getChatProfile } from "../../messages/utils/chatProfile";
import { getRequestDetails } from "../../request/services/request.service";
import { getTripDetails } from "../../trip/services/trip.service";
import type { ProfileTarget } from "../validations/publicProfile";

type Source =
  | { kind: "trip"; id: string; uid?: string }
  | { kind: "request"; id: string; uid?: string }
  | { kind: "message"; item: InboxMessage };

export function useOpenProfile() {
  const client = useQueryClient();
  const router = useRouter();
  const { showToast } = useToast();
  const pending = useRef<symbol | null>(null);

  useFocusEffect(useCallback(() => () => {
    pending.current = null;
  }, []));

  function trip(id: string) {
    return client.fetchQuery({
      queryKey: ["trips", "details", id],
      queryFn: () => getTripDetails(id),
      staleTime: 60_000,
      retry: false,
    });
  }

  function request(id: string) {
    return client.fetchQuery({
      queryKey: ["requests", "details", id],
      queryFn: () => getRequestDetails(id),
      staleTime: 60_000,
      retry: false,
    });
  }

  async function resolve(source: Source): Promise<ProfileTarget | undefined> {
    if (source.kind === "trip") {
      const uid = source.uid || (await trip(source.id)).driver.uid;
      return { uid, role: "driver" };
    }
    if (source.kind === "request") {
      const uid = source.uid || (await request(source.id)).requester.uid;
      return { uid, role: "requester" };
    }

    const { item } = source;
    const currentUserUid = (await getAuthSession())?.user.id;
    if (!currentUserUid) return;
    let participantUid = item.recipientUid;
    if (!participantUid) {
      const messages = await client.fetchQuery({
        queryKey: messageKeys.messages(item.msgId),
        queryFn: () => messageService.getConversationMessages(item.msgId),
        staleTime: 60_000,
        retry: false,
      });
      const peer = messages.find(message => {
        const uid = message.sender?.uid ?? message.senderId;
        return message.type !== "system" && message.senderId !== "me" &&
          uid && uid !== currentUserUid;
      });
      participantUid = peer?.sender?.uid ?? peer?.senderId ?? undefined;
    }
    const details = item.requestId ? await request(item.requestId) : undefined;
    const driverUid = details?.driver?.uid ??
      (!details && item.tripId ? (await trip(item.tripId)).driver.uid : undefined);
    return getChatProfile({
      currentUserUid,
      participantUid,
      requesterUid: details?.requester.uid,
      driverUid,
    });
  }

  return async (source: Source) => {
    if (pending.current) return;
    const attempt = Symbol();
    pending.current = attempt;
    try {
      const target = await resolve(source);
      if (pending.current !== attempt) return;
      if (!target?.uid) {
        showToast("This profile is unavailable.");
        return;
      }
      router.push({ pathname: "/public-profile/[uid]", params: target });
    } catch {
      if (pending.current === attempt) showToast("Could not open profile. Please try again.");
    } finally {
      if (pending.current === attempt) pending.current = null;
    }
  };
}
