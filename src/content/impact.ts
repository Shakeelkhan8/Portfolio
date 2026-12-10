/**
 * The home page's engineering-impact section: each published number with
 * what it actually measures. Every figure and sentence comes from the case
 * studies in src/content/projects (and so from the verified CV); add a
 * number here only with the same evidence. tests/unit/content-claims.test.ts
 * scans this file.
 */
export type ImpactItem = {
  value: string;
  label: string;
  explanation: string;
  /** Case study the number comes from. */
  projectSlug: string;
};

export const impact: ImpactItem[] = [
  {
    value: "100+",
    label: "hours a month of manual reporting removed",
    explanation:
      "Hum Network's operations team built Excel reports by hand from several data sources, which took more than 100 hours a month. The reporting backend I built generates them automatically, and its output was checked against the manual reports before the switch.",
    projectSlug: "enterprise-reporting-automation",
  },
  {
    value: "10+",
    label: "companies running their deliveries on one platform",
    explanation:
      "The dispatch SaaS I work on at Elityx runs deliveries for 10+ companies in Saudi Arabia on one shared application, with each company's data kept separate by the tenant-isolation layer I designed.",
    projectSlug: "dispatch-management-saas",
  },
  {
    value: "Under 1 hour",
    label: "per COD reconciliation cycle, down from hours",
    explanation:
      "I designed the platform's financial core: a double-entry ledger, invoicing and idempotent postings. Reconciling cash-on-delivery collections used to take hours of partly manual work; each cycle now finishes in under an hour.",
    projectSlug: "dispatch-management-saas",
  },
];
