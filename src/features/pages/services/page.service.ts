import { apiEndpoints } from "../../../constant/url";
import { apiRequest } from "../../../shared/api/apiClient";
import type { PageDetail, PageSummary } from "../types/page";
import {
  pageResponseSchema,
  pagesResponseSchema,
  pageSlugSchema,
} from "../validations/page";

export const pageService = {
  async listPages(signal?: AbortSignal): Promise<PageSummary[]> {
    const response = await apiRequest<unknown>(apiEndpoints.pages.listPages, {
      skipAuth: true,
      signal,
    });
    return pagesResponseSchema.parse(response).data;
  },

  async getPage(slug: string, signal?: AbortSignal): Promise<PageDetail> {
    const path = apiEndpoints.pages.pageDetails.replace(
      ":slug",
      pageSlugSchema.parse(slug),
    );
    const response = await apiRequest<unknown>(path, { skipAuth: true, signal });
    const page = pageResponseSchema.parse(response).data;
    if (page.slug !== slug) throw new Error("Unexpected page.");
    return page;
  },
};
