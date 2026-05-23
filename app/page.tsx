import { JobBoard } from "@/components/job-board";
import { listJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function Home() {
  let initialJobs: Awaited<ReturnType<typeof listJobs>> = [];

  try {
    initialJobs = await listJobs();
  } catch (err) {
    console.error("Failed to load jobs:", err);
  }

  return (
    <main className="flex min-h-full flex-1 flex-col">
      <JobBoard initialJobs={initialJobs} />
    </main>
  );
}
