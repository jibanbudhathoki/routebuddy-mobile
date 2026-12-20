import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { apiRequest } from "../../../shared/api/apiClient";
import { apiEndpoints } from "../../../constant/url";
import type {
  ChatMediaFile,
  ChatMediaUploadResponse,
} from "../types/chatMedia.types";
import { chatMediaUploadResponseSchema } from "../validations/chatMedia";

const maxPhotoEdge = 1600;

async function prepareChatPhoto(file: ChatMediaFile): Promise<ChatMediaFile> {
  const { width, height } = file;
  if (!width || !height || !/^image\/(jpeg|jpg|png|heic|heif)$/i.test(file.mimeType)) {
    return file;
  }
  if (Math.max(width, height) <= maxPhotoEdge && (file.size ?? 0) < 1024 * 1024) {
    return file;
  }

  try {
    const context = ImageManipulator.manipulate(file.uri);
    try {
      if (Math.max(width, height) > maxPhotoEdge) {
        context.resize(width >= height ? { width: maxPhotoEdge } : { height: maxPhotoEdge });
      }
      const image = await context.renderAsync();
      try {
        const { uri } = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.78 });
        return {
          uri,
          fileName: file.fileName.replace(/\.[^.]+$/, "") + ".jpg",
          mimeType: "image/jpeg",
        };
      } finally {
        image.release();
      }
    } finally {
      context.release();
    }
  } catch {
    // A device may be able to pick a photo it cannot re-encode.
    return file;
  }
}

export const chatMediaService = {
  upload: async (original: ChatMediaFile): Promise<ChatMediaUploadResponse> => {
    const file = await prepareChatPhoto(original);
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
      `${apiEndpoints.messages.uploadMedia}?folder=chat`,
      {
        method: "POST",
        body: formData,
        timeoutMs: 120_000,
      },
    );

    const responseRecord =
      typeof response === "object" && response !== null
        ? (response as Record<string, unknown>)
        : null;
    const dataRecord =
      responseRecord?.data !== null && typeof responseRecord?.data === "object"
        ? (responseRecord.data as Record<string, unknown>)
        : null;
    const failedResponse = dataRecord?.success === false
      ? dataRecord
      : responseRecord?.success === false
        ? responseRecord
        : null;
    if (failedResponse) {
      throw new Error(
        typeof failedResponse.message === "string"
          ? failedResponse.message
          : "Unable to upload this attachment.",
      );
    }
    const parsedResponse = chatMediaUploadResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        "The upload response did not include a valid mediaKey or photoKey.",
      );
    }
    return parsedResponse.data;
  },
};
