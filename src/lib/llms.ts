import { routes } from "@/config/navigation";
import type { ExperienceEntry, Project } from "@/types";
import type { SiteConfig } from "@/types/cms";

type LlmsInput = {
  site: SiteConfig;
  currentRole: ExperienceEntry | undefined;
  projects: Project[];
};

/**
 * /llms.txt (llmstxt.org): a plain summary of who the site belongs to and
 * where the facts live, for AI assistants that read it. Built from the same
 * content as the pages so it can't drift from them.
 *
 * Location stays out, like the rest of the client-facing copy; so do the
 * phone number and the legal name.
 */
export function buildLlmsTxt({ site, currentRole, projects }: LlmsInput): string {
  const page = (path: string) => `${site.url}${path}`;
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.name}: ${site.description}`,
    "",
  ];

  if (currentRole) {
    lines.push(`Current role: ${currentRole.role} at ${currentRole.company}.`, "");
  }

  lines.push(
    "## About",
    `- [About](${page(routes.about)}): background and how ${site.name} works`,
    `- [Experience](${page(routes.experience)}): work history`,
    `- [Resume](${page(routes.resume)}): resume and PDF download`,
    `- [Contact](${page(routes.contact)}): how to get in touch`,
    "",
  );

  if (projects.length > 0) {
    lines.push("## Case studies");
    for (const project of projects) {
      lines.push(`- [${project.title}](${page(routes.project(project.slug))}): ${project.summary}`);
    }
    lines.push("");
  }

  const profiles = [
    site.links.github ? `- [GitHub](${site.links.github})` : null,
    site.links.linkedin ? `- [LinkedIn](${site.links.linkedin})` : null,
  ].filter((line): line is string => line !== null);

  if (profiles.length > 0) {
    lines.push("## Profiles", ...profiles, "");
  }

  return lines.join("\n");
}
