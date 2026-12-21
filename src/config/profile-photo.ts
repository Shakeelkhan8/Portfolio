import { siteConfig } from "@/config/site";

/**
 * The owner's photo: the same picture as the GitHub and LinkedIn avatars, so
 * search engines can match the face across the three sites. One file feeds
 * the page portrait, the Person schema, the sitemap and the link preview.
 *
 * The alt text names the person and the role only. Location stays out, like
 * the rest of the client-facing copy (tests/unit/content-claims.test.ts).
 */
export const profilePhoto = {
  src: "/images/shakeel-khan.jpg",
  width: 460,
  height: 460,
  alt: `${siteConfig.name}, full stack developer and software engineer`,
} as const;
