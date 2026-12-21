import { getFeaturedExperience, getProjects, getSiteConfig } from "@/lib/content";
import { buildLlmsTxt } from "@/lib/llms";

export async function GET() {
  const [site, currentRole, projects] = await Promise.all([
    getSiteConfig(),
    getFeaturedExperience(),
    getProjects(),
  ]);

  return new Response(buildLlmsTxt({ site, currentRole, projects }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
