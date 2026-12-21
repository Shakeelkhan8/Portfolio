"use client";

import { useSelectedLayoutSegments } from "next/navigation";

/**
 * Builds the public path from route segments, skipping route groups such as
 * `(site)`: [] is "/", ["projects", "keystone"] is "/projects/keystone".
 */
export function pathFromSegments(segments: readonly string[]): string {
  const parts = segments.filter((segment) => !segment.startsWith("("));
  return `/${parts.join("/")}`;
}

/**
 * The current page's path, for the site navigation (header, tab bar, links).
 *
 * Read from the route tree, not the URL. Pages here are prerendered and the
 * site has a middleware, and Next documents that `usePathname()` can then
 * differ between server and browser. It did: when Vercel regenerated the home
 * page, usePathname() returned "/index" on the server (the cached payload
 * records the URL as ["", "index"]), so its HTML carried the inner-page nav,
 * the browser rendered the home nav, and React threw hydration error #418 on
 * every visit. The route tree always names the page that actually rendered.
 *
 * Only valid in components rendered by the (site) layout, which is where
 * every caller lives (SiteShell).
 */
export function useSitePath(): string {
  return pathFromSegments(useSelectedLayoutSegments());
}
