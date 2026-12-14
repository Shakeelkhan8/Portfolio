import type { ExperienceEntry, Education, Accomplishment } from "@/types";

/**
 * Experience as a senior portfolio shows it (user, 2026-12-13): a summary of the
 * product and scope, then a few outcome-first highlights with a bold label, and a
 * link to the case study that tells the story in depth. No technology list at
 * the end of each role. Internships were dropped; the CV has none either.
 * Every fact matches the master CV (v20).
 */
export const experience: ExperienceEntry[] = [
  {
    id: "elityx",
    role: "Senior Full Stack Developer",
    company: "Elityx",
    location: "Islamabad, Pakistan",
    startDate: "2025-11",
    endDate: null,
    featured: true,
    summary:
      "Multi-tenant logistics and dispatch SaaS used by 10+ delivery companies in Saudi Arabia, and Sakani Naglah, a furniture-moving booking platform. I designed the platform's core flows, was its primary backend engineer through early growth, and onboarded and mentored the four developers who joined.",
    highlights: [
      "**Auto-dispatch.** About half of all shipments are now assigned with no dispatcher: the engine batches shipments into delivery runs and checks each driver against 12 eligibility constraints.",
      "**Financial core.** COD reconciliation went from hours to under an hour, on a double-entry ledger with idempotent postings I designed. I also fixed a race that could pay a merchant twice.",
      "**Platform.** Tenant isolation by default for every query, white-label subdomains for 3PL partners, and the REST APIs behind the operations portal and the drivers' app.",
      "**Integrations.** An integration framework other engineers extended (Odoo), EdfaPay payments, Shopify, Salla and Zid store sync, and WASL compliance-API features.",
      "**Frontend.** Built the Sakani Naglah React and TypeScript frontend end to end, including a HyperPay checkout that resumes interrupted payments.",
      "**Releases.** A deployment gate runs the payment tests before every release and has already stopped faulty releases.",
    ],
  },
  {
    id: "independent",
    role: "Independent Developer",
    company: "Self-employed",
    location: "Remote",
    startDate: "2023-01",
    endDate: null,
    highlights: [
      "Laravel project work alongside full-time roles: payment integrations, AI features, upgrades, store sync and bug fixes.",
      "Built a billing and subscriber system for small internet service providers in 2023 that ran in production: billing, subscription plans, usage tracking and a customer portal.",
      "Built websites for small businesses, including a multi-branch martial arts academy with class timetables, fees per branch and an enrolment form.",
    ],
  },
  {
    id: "hum-network",
    role: "Backend Engineer",
    company: "Hum Network Limited",
    location: "Islamabad, Pakistan",
    startDate: "2023-09",
    endDate: "2025-10",
    summary:
      "Built the backend behind Hum Network's internal reporting, newsroom tooling and live on-air data: the systems that put market prices, headlines and election results on screen during live broadcasts, including the 2024 general election coverage.",
    highlights: [
      "**Reporting automation.** Eliminated 100+ staff hours of manual Excel work every month with a full-stack Laravel reporting platform: searchable broadcast data and one-click Excel and PDF exports, validated against the manual reports before the switch.",
      "**Real-time on-air data.** Built the Node.js and Socket.IO pipelines that put live PSX market data on air within about 5 seconds and feed fuel prices, gold rates and weather straight into Ross XPression broadcast graphics.",
      "**Newsroom platform.** Gave editors one system to run tickers, headers and prompter scripts for live shows; its JSON feed drives the on-air graphics with no manual hand-off.",
      "**Election 2024.** Co-built the end-to-end results system for live general-election coverage in PHP: role-based data entry with audit logging, feeding public results pages and on-air graphics.",
    ],
  },
  {
    id: "iprofessional",
    role: "Web Developer",
    company: "iProfessional Inc.",
    location: "Houston, TX, USA (Remote)",
    startDate: "2022-10",
    endDate: "2023-08",
    summary:
      "US digital agency. Custom CRM features and reusable website components for client projects.",
    highlights: [
      "**CRM.** Built custom Laravel CRM modules and REST API integrations with third-party platforms, automating client follow-ups and lead tracking across multiple client deployments.",
      "**Components.** A library of 20+ reusable WordPress blocks cut front-end build time on client projects by about 30%.",
    ],
  },
];

/** Experience id → the case study that tells that role's story in depth. */
export const experienceCaseStudies: Record<string, string> = {
  elityx: "dispatch-management-saas",
  "hum-network": "enterprise-reporting-automation",
};

export const education: Education = {
  degree: "BS Software Engineering",
  institution: "SZABIST",
  location: "Islamabad, Pakistan",
  startDate: "2019-11",
  endDate: "2024-02",
};

export const accomplishments: Accomplishment[] = [
  {
    text: "Built an auto-dispatch engine that assigns about half of all shipments on a SaaS used by 10+ logistics companies.",
  },
  {
    text: "Cut COD reconciliation from hours to under an hour with a double-entry financial core.",
  },
  {
    text: "Saved Hum Network 100+ staff hours a month by automating manual Excel reporting.",
  },
  {
    text: "Put live PSX market data on air within about 5 seconds with real-time Node.js pipelines.",
  },
];

/** Same summary as the master CV (v20). */
export const resumeSummary =
  "A software engineer with 5+ years of hands-on experience delivering scalable, secure and maintainable software across the full stack. Skilled in PHP/Laravel, Node.js, TypeScript, React and PostgreSQL, and comfortable owning a product from architecture and API design to deployment, monitoring and support. Experienced in multi-tenant SaaS, third-party and payment integrations, data integrity and concurrency-safe systems, working closely with product and business teams.";
