import {
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const jobs = pgTable("jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  sourceUrl: text("source_url").notNull(),
  company: text("company").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  payRange: text("pay_range"),
  level: text("level"),
  location: text("location"),
  stage: text("stage").notNull().default("saved"),
  notes: text("notes").default(""),
  extractedJson: jsonb("extracted_json"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type JobRow = typeof jobs.$inferSelect;
export type NewJobRow = typeof jobs.$inferInsert;
