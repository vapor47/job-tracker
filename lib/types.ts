export const STAGES = [
  "saved",
  "applied",
  "recruiter_screen",
  "phone_screen",
  "technical",
  "onsite",
  "offer",
  "rejected",
  "withdrawn",
] as const;

export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  saved: "Saved",
  applied: "Applied",
  recruiter_screen: "Recruiter",
  phone_screen: "Phone",
  technical: "Technical",
  onsite: "Onsite",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export type Job = {
  id: string;
  sourceUrl: string;
  company: string;
  title: string;
  description: string | null;
  payRange: string | null;
  level: string | null;
  location: string | null;
  stage: Stage;
  notes: string | null;
  extractedJson: unknown;
  createdAt: string;
  updatedAt: string;
};

export function jobFromRow(row: {
  id: string;
  sourceUrl: string;
  company: string;
  title: string;
  description: string | null;
  payRange: string | null;
  level: string | null;
  location: string | null;
  stage: string;
  notes: string | null;
  extractedJson: unknown;
  createdAt: Date;
  updatedAt: Date;
}): Job {
  return {
    id: row.id,
    sourceUrl: row.sourceUrl,
    company: row.company,
    title: row.title,
    description: row.description,
    payRange: row.payRange,
    level: row.level,
    location: row.location,
    stage: row.stage as Stage,
    notes: row.notes,
    extractedJson: row.extractedJson,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
