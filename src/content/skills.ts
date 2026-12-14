import type { SkillGroup } from "@/types";

/**
 * Tech stack groups (CMS skill categories via content:sync). Each item is
 * verified from the CV, a repository, or the user's own confirmation
 * (mobile and security items, 2026-11-19; Python, GraphQL, MongoDB, JWT /
 * OAuth 2.0, Kubernetes, Nginx and RabbitMQ / Kafka, 2026-11-21). The user
 * asked to keep every earlier skill (2026-11-19) and to drop iOS (Swift)
 * (2026-11-21).
 */
export const skillGroups: SkillGroup[] = [
  {
    category: "Languages",
    skills: ["TypeScript", "JavaScript", "PHP 8.4", "Python", "Go", "SQL"],
  },
  {
    category: "Backend",
    skills: [
      "Node.js",
      "NestJS",
      "Express",
      "Laravel",
      "REST APIs",
      "GraphQL",
      "WebSockets",
      "Queues and scheduled jobs",
      "RabbitMQ / Kafka",
      "Idempotent webhooks",
      "Multi-tenancy",
      "RBAC",
      "Adapter pattern",
    ],
  },
  {
    category: "Frontend",
    skills: [
      "React",
      "Next.js",
      "Vue.js",
      "Livewire",
      "Vite",
      "Tailwind CSS",
      "Blade",
      "jQuery",
    ],
  },
  {
    category: "Mobile",
    skills: ["React Native", "Flutter"],
  },
  {
    category: "Data",
    skills: [
      "PostgreSQL",
      "MySQL",
      "Redis",
      "MongoDB",
      "Prisma",
      "Supabase",
      "Row-level security",
      "Schema design",
      "Indexing",
      "Migrations",
    ],
  },
  {
    category: "Payments and integrations",
    skills: [
      "Stripe",
      "HyperPay",
      "EdfaPay",
      "Shopify",
      "Salla",
      "Zid",
      "WooCommerce",
      "Odoo",
      "Webhooks",
    ],
  },
  {
    category: "Security",
    skills: [
      "Secure development",
      "JWT / OAuth 2.0",
      "OWASP web app audits",
      "Code security reviews",
      "Server hardening",
      "Dependency audits",
    ],
  },
  {
    category: "AI integration",
    skills: [
      "OpenAI API",
      "Claude API",
      "Structured output",
      "Evals",
      "Batch processing",
      "Spend limits",
    ],
  },
  {
    category: "DevOps and testing",
    skills: [
      "Docker",
      "Kubernetes",
      "Nginx",
      "GitHub Actions",
      "AWS (EC2, S3, RDS)",
      "Vercel",
      "Linux",
      "OpenTelemetry",
      "Sentry",
      "Vitest",
      "Pest and PHPUnit",
      "Playwright",
      "Larastan",
    ],
  },
];

export const aboutIntro = [
  "I'm Shakeel, a software engineer with 5+ years of hands-on experience across the full stack, in PHP/Laravel, Node.js, TypeScript, React and PostgreSQL. I'm most useful where a product has to be right, not just shipped: multi-tenant SaaS, integrations with other systems, money and data that must add up, and features that keep working under real load.",
  "At Elityx I designed the core flows of a logistics SaaS now used by 10+ companies, built its dispatch, financial and integration layers, and mentored the developers who joined. Before that I built the systems that put live data on air at Hum Network.",
  "I write down decisions so the next engineer can carry on, every fix ships with a test that proves it, and I stay with what I ship after launch: monitoring, fixes and steady improvement. I'm open to full-time roles, and to well-scoped project work.",
  "Tell me what you need, and I'll tell you honestly whether I'm the right fit.",
];
