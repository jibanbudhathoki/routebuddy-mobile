import type { z } from "zod";
import type { pageDetailSchema, pageSummarySchema } from "../validations/page";

export type PageSummary = z.infer<typeof pageSummarySchema>;
export type PageDetail = z.infer<typeof pageDetailSchema>;
