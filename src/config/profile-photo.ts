import { siteConfig } from "@/config/site";

/**
 * The owner's photo: the LinkedIn profile picture, cropped to head and
 * shoulders and otherwise unedited. Using the same picture as the profiles
 * lets search engines match the face across sites. One file feeds the page
 * portrait, the Person schema, the sitemap and the link preview; a new
 * picture gets a new file name so cached copies of the old one don't linger.
 *
 * The alt text names the person and the role only. Location stays out, like
 * the rest of the client-facing copy (tests/unit/content-claims.test.ts).
 */
export const profilePhoto = {
  src: "/images/shakeel-khan-headshot.jpg",
  width: 480,
  height: 480,
  alt: `${siteConfig.name}, full stack developer and software engineer`,
} as const;
