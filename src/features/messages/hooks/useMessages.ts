import { Image } from "expo-image";
import { useIsFocused } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messageService } from "../services/messageService";
import { chatMediaService } from "../services/chatMediaService";
import type {
  CreateConversationData,
  InboxMessage,
  SendMessageData,
} from "../types/message.types";
import type { ChatMediaFile } from "../types/chatMedia.types";
import { formatMessagePreview } from "../utils/messagePreview";

export const messageKeys = {
  all: ["messages"] as const,
  conversations: () => [...messageKeys.all, "conversations"] as const,
  messages: (conversationId: string) =>
    [...messageKeys.all, "conversation", conversationId] as const,
};

export const useListMessages = () => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: messageKeys.conversations(),
    queryFn: async () => {
      const fetchedConversations = await messageService.listMessages();
      const cachedConversations = queryClient.getQueryData<InboxMessage[]>(
        messageKeys.conversations(),
      );
      if (!cachedConversations) return fetchedConversations;

      const cachedById = new Map(
        cachedConversations.map((conversation) => [
          conversation.msgId,
          conversation,
        ]),
      );
      return fetchedConversations.map((conversation) => {
        const cached = cachedById.get(conversation.msgId);
        if (!cached?.latestMsgIsOwn || conversation.latestMsgIsOwn) {
          return conversation;
        }

        const cachedTime = Date.parse(cached.timestamp ?? "");
        const fetchedTime = Date.parse(conversation.timestamp ?? "");
        if (
          !Number.isFinite(cachedTime) ||
          !Number.isFinite(fetchedTime) ||
          cachedTime <= fetchedTime
        ) {
          return conversation;
        }

        return {
          ...conversation,
          latestMsg: cached.latestMsg,
          latestMsgIsOwn: true,
          timestamp: cached.timestamp ?? conversation.timestamp,
        };
      });
    },
  });
};

export const useCreateConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateConversationData) =>
      messageService.createConversation(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: messageKeys.conversations(),
      });
    },
  });
};

export const useConversationMessages = (conversationId: string, poll = true) => {
  const focused = useIsFocused();
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: messageKeys.messages(conversationId),
    queryFn: async () => {
      const messages = await messageService.getConversationMessages(conversationId);
      const previous = queryClient.getQueryData<typeof messages>(
        messageKeys.messages(conversationId),
      );
      const previousUrls = new Set(previous?.slice(-8).map((item) => item.mediaUrl));
      const urls = messages.slice(-8).flatMap(({ type, mediaUrl, deletedAt }) =>
        type === "image" && !deletedAt && mediaUrl && !previousUrls.has(mediaUrl)
          ? [mediaUrl]
          : [],
      ).slice(-4);
      if (urls.length) {
        // Warm the disk cache without retaining full-resolution originals in memory.
        void Image.prefetch(urls, "disk").catch(() => false);
      }
      return messages;
    },
    enabled: Boolean(conversationId) && focused,
    refetchInterval: poll && focused ? 3_000 : false,
    refetchIntervalInBackground: false,
  });
};

export const useMarkConversationRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationUid: string) =>
      messageService.markConversationRead(conversationUid),
    onSuccess: (result) => {
      const readMessageUids = new Set(result.messageUids);
      queryClient.setQueryData(
        messageKeys.messages(result.conversationUid),
        (messages: Awaited<
          ReturnType<typeof messageService.getConversationMessages>
        > | undefined) =>
          messages?.map((message) =>
            readMessageUids.has(message.id)
              ? {
                  ...message,
                  isRead: true,
                  readBy: Array.from(
                    new Set([...(message.readBy ?? []), result.userUid]),
                  ),
                }
              : message,
          ),
      );
      queryClient.setQueryData(
        messageKeys.conversations(),
        (conversations: InboxMessage[] | undefined) =>
          conversations?.map((conversation) =>
            conversation.msgId === result.conversationUid
              ? { ...conversation, isRead: true, unreadCount: 0 }
              : conversation,
          ),
      );
    },
  });
};

export const useSendConversationMessage = (conversationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SendMessageData) =>
      messageService.sendMessage(conversationId, data),
    onSuccess: (message) => {
      // A poll started before the POST must not overwrite the confirmed message.
      const key = messageKeys.messages(conversationId);
      if (queryClient.getQueryData(key)) {
        void queryClient.cancelQueries({ queryKey: key });
      }
      queryClient.setQueryData(
        messageKeys.messages(conversationId),
        (currentMessages: typeof message[] | undefined) => {
          const messages = currentMessages ?? [];
          if (messages.some((currentMessage) => currentMessage.id === message.id)) {
            return messages;
          }
          return [...messages, message].sort(
            (left, right) =>
              new Date(left.createdAt).getTime() -
              new Date(right.createdAt).getTime(),
          );
        },
      );
      queryClient.setQueryData(
        messageKeys.conversations(),
        (conversations: InboxMessage[] | undefined) =>
          conversations?.map((conversation) =>
            conversation.msgId === conversationId
              ? {
                  ...conversation,
                  latestMsg: formatMessagePreview(
                    message.text,
                    message.type,
                    true,
                  ),
                  latestMsgIsOwn: true,
                  timestamp: message.createdAt,
                }
              : conversation,
          ),
      );
      void queryClient.invalidateQueries({
        queryKey: messageKeys.conversations(),
      });
    },
  });
};

export const useUploadChatMedia = () =>
  useMutation({
    mutationFn: (file: ChatMediaFile) => chatMediaService.upload(file),
  });

export const useDeleteConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: messageService.deleteConversation,
    onSuccess: async (_result, conversationId) => {
      queryClient.removeQueries({
        queryKey: messageKeys.messages(conversationId),
      });
      await queryClient.invalidateQueries({
        queryKey: messageKeys.conversations(),
      });
    },
  });
};

export const useDeleteMessages = (conversationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: messageService.deleteMessages,
    onSuccess: async (_deletedCount, messageUids) => {
      queryClient.setQueryData(
        messageKeys.messages(conversationId),
        (messages: Awaited<ReturnType<typeof messageService.getConversationMessages>> | undefined) =>
          messages?.filter((message) => !messageUids.includes(message.id)),
      );
      await queryClient.invalidateQueries({
        queryKey: messageKeys.conversations(),
      });
    },
  });
};

export const useReactToMessage = (conversationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ messageUid, emoji }: { messageUid: string; emoji: string }) =>
      messageService.reactToMessage(messageUid, emoji),
    onSuccess: async (updatedMessage) => {
      queryClient.setQueryData(
        messageKeys.messages(conversationId),
        (messages: Awaited<ReturnType<typeof messageService.getConversationMessages>> | undefined) =>
          messages?.map((message) =>
            message.id === updatedMessage.id
              ? {
                  ...message,
                  ...updatedMessage,
                  sender: updatedMessage.sender ?? message.sender,
                }
              : message,
          ),
      );
      await queryClient.invalidateQueries({
        queryKey: messageKeys.conversations(),
      });
    },
  });
};
