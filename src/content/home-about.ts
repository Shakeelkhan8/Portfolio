/**
 * The home page's About section and the hero's proof line. Every sentence
 * is the user's own account, approved on 2026-11-19, or comes from the
 * verified CV: the financial engine, tenant isolation and integrations
 * (Elityx), real-time pipelines and newsroom tools (HUM Network), and
 * mentoring four developers. Mobile apps and security audits are the
 * user's own report. tests/unit/content-claims.test.ts scans this file.
 */

export type HomeStat = {
  value: string;
  label: string;
};

/**
 * The ruled line along the bottom of the hero. "5+ years" counts from the
 * first internship (Jan 2021); full-time work started Oct 2022. The user
 * chose it on 2026-11-23 knowing that (see content-claims.test.ts).
 */
export const heroStats: HomeStat[] = [
  // The user's chosen wording (2026-11-23).
  { value: "5+ years", label: "of practical delivery" },
  { value: "Full stack", label: "to infrastructure" },
  { value: "Reliable systems", label: "in real use" },
];

export const homeAbout = {
  eyebrow: "About me",
  headline: ["Careful systems.", "Dependable delivery."],
  paragraphs: [
    "I build and run digital products across full stack web development, SaaS platforms, APIs and integrations, AI features, mobile apps, DevOps and live broadcast systems.",
    // ChatGPT's research-backed pick, chosen by the user (2026-12-13): natural, broad, no company names.
    "I've spent 5+ years building software for real-world use, from live broadcast systems and newsroom tools to SaaS products used by businesses every day. More recently, I helped shape a logistics platform now used by 10+ delivery companies, taking ownership of core backend systems and helping other developers find their footing. I enjoy working across the product, understanding the problems behind the requirements, and building software that makes complicated processes easier to manage.",
    "I stay involved from planning and architecture through deployment, monitoring and steady improvement, and I write decisions down so the next engineer can carry on.",
  ],
  highlights: [
    // Matches the hero's "5+ years" (2026-11-23).
    { value: "5+ years", label: "Practical delivery" },
    { value: "Multidisciplinary", label: "Web, SaaS, mobile, DevOps, broadcast" },
    { value: "Full cycle", label: "Plan, build, deploy, support" },
  ] satisfies HomeStat[],
} as const;
