import { useQuery } from "@tanstack/react-query";

import { pageService } from "../services/page.service";

export function usePages() {
  return useQuery({
    queryKey: ["pages", "list"],
    queryFn: ({ signal }) => pageService.listPages(signal),
    retry: 1,
  });
}

export function usePage(slug: string) {
  return useQuery({
    queryKey: ["pages", "detail", slug],
    queryFn: ({ signal }) => pageService.getPage(slug, signal),
    retry: 1,
  });
}
