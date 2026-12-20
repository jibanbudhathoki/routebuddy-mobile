export const pageSlugs = {
  about: "about-us",
  privacy: "privacy-and-policy",
  terms: "terms-and-condition",
} as const;

export function pageHref(slug: string) {
  return { pathname: "/pages/[slug]", params: { slug } } as const;
}
