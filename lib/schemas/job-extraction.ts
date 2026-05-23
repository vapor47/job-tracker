import { z } from "zod";

export const jobExtractionSchema = z.object({
  company: z.string().min(1),
  title: z.string().min(1),
  description: z.string().nullable(),
  payRange: z.string().nullable(),
  level: z.string().nullable(),
  location: z.string().nullable(),
});

export type JobExtraction = z.infer<typeof jobExtractionSchema>;

/** JSON Schema for Anthropic structured outputs */
export const jobExtractionJsonSchema = {
  type: "object" as const,
  properties: {
    company: { type: "string" as const },
    title: { type: "string" as const },
    description: { type: ["string", "null"] as const },
    payRange: { type: ["string", "null"] as const },
    level: { type: ["string", "null"] as const },
    location: { type: ["string", "null"] as const },
  },
  required: [
    "company",
    "title",
    "description",
    "payRange",
    "level",
    "location",
  ] as const,
  additionalProperties: false,
};
