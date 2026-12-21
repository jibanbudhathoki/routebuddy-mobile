import { z } from "zod";

export const pageSlugSchema = z.string().regex(/^[a-zA-Z0-9_-]+$/);

export const pageSummarySchema = z.object({
  slug: pageSlugSchema,
  title: z.string().trim().min(1),
  updatedAt: z.iso.datetime({ offset: true }).nullish(),
});

export const pageDetailSchema = pageSummarySchema.extend({
  content: z.string().trim().nullish(),
  contentHtml: z.string().trim().nullish(),
});

export const pagesResponseSchema = z.object({ data: z.array(pageSummarySchema) });
export const pageResponseSchema = z.object({ data: pageDetailSchema });
