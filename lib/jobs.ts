import { desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { jobFromRow, type Job, type Stage } from "@/lib/types";

export async function listJobs(stage?: Stage): Promise<Job[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(jobs)
    .where(stage ? eq(jobs.stage, stage) : undefined)
    .orderBy(desc(jobs.updatedAt));
  return rows.map(jobFromRow);
}
