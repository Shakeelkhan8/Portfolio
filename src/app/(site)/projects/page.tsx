import type { Metadata } from "next";
import { buildPageMetadata, getMetadataContext } from "@/lib/metadata";
import { routes } from "@/config/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const ctx = await getMetadataContext();
  return buildPageMetadata(ctx, {
    title: "Projects and case studies",
    description:
      "Case studies by Shakeel Khan: a multi-tenant dispatch SaaS, real-time broadcast data and reporting, payment reconciliation and AI side projects, with the decisions and trade-offs behind each.",
    path: routes.projects,
  });
}

export { default } from "./projects-page";
