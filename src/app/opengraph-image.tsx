import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profilePhoto } from "@/config/profile-photo";
import { getCtaSection, getSiteConfig } from "@/lib/content";
import { DEFAULT_OG_IMAGE_ID } from "@/lib/og/default-image";
import { OG_SIZE, OgCard } from "@/lib/og/og-card";

// Use the Node.js runtime: the Edge runtime has a 1 MB bundle limit on Vercel,
// and next/og's ImageResponse (WASM renderer + font handling) exceeds it.
export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateImageMetadata() {
  const site = await getSiteConfig();
  return [
    {
      id: DEFAULT_OG_IMAGE_ID,
      alt: `${site.name} | ${site.title}`,
    },
  ];
}

/**
 * The owner's photo as a data: URL; Satori can't fetch site-relative paths.
 * next.config traces the file into this route. If it is missing anyway, the
 * card renders without the photo rather than failing.
 */
async function readProfilePhoto(): Promise<string | null> {
  try {
    const file = await readFile(join(process.cwd(), "public", profilePhoto.src));
    return `data:image/jpeg;base64,${file.toString("base64")}`;
  } catch (error) {
    console.error("[og] profile photo unreadable", error);
    return null;
  }
}

/**
 * Default link preview: the owner's photo, name and role, so a shared link
 * shows who the site belongs to. The hero intro follows the role.
 */
export default async function OpenGraphImage() {
  const [site, hero, photo] = await Promise.all([
    getSiteConfig(),
    getCtaSection("home_hero"),
    readProfilePhoto(),
  ]);
  const intro = hero?.description?.trim() || site.description;

  return new ImageResponse(
    (
      <OgCard
        // One area only: the photo leaves room for one line.
        eyebrow={["Full stack engineering", ...site.expertise.slice(0, 1)].join(" · ")}
        title={site.name}
        description={`${site.title}. ${intro}`}
        footer={new URL(site.url).host}
        photo={photo}
      />
    ),
    { ...OG_SIZE },
  );
}
