CREATE TABLE IF NOT EXISTS "jobs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "source_url" text NOT NULL,
  "company" text NOT NULL,
  "title" text NOT NULL,
  "description" text,
  "pay_range" text,
  "level" text,
  "location" text,
  "stage" text DEFAULT 'saved' NOT NULL,
  "notes" text DEFAULT '',
  "extracted_json" jsonb,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
