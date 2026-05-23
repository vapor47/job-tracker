"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useCallback, useState } from "react";

import { AddJobForm } from "./add-job-form";
import { JobCard } from "./job-card";
import { JobDetailSheet } from "./job-detail-sheet";
import { JobSearch } from "./job-search";
import { STAGES, STAGE_LABELS, type Job, type Stage } from "@/lib/types";

function StageColumn({
  stage,
  jobs,
  onOpen,
}: {
  stage: Stage;
  jobs: Job[];
  onOpen: (job: Job) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <div
      ref={setNodeRef}
      className={`flex w-64 shrink-0 flex-col rounded-xl border bg-zinc-50/80 dark:bg-zinc-900/50 ${
        isOver
          ? "border-blue-400 ring-2 ring-blue-400/30"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <div className="border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          {STAGE_LABELS[stage]}
        </h3>
        <span className="text-xs text-zinc-500">{jobs.length}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2 min-h-[120px]">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}

type Props = {
  initialJobs: Job[];
};

export function JobBoard({ initialJobs }: Props) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Job | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const loadJobs = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/jobs");
      const data = (await res.json()) as { jobs?: Job[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to load jobs");
      setJobs(data.jobs ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    }
  }, []);

  async function moveJob(jobId: string, stage: Stage) {
    const prev = jobs;
    setJobs((list) =>
      list.map((j) => (j.id === jobId ? { ...j, stage } : j)),
    );

    const res = await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    const data = (await res.json()) as { job?: Job; error?: string };
    if (!res.ok) {
      setJobs(prev);
      setError(data.error ?? "Failed to update stage");
      return;
    }
    if (data.job) {
      setJobs((list) =>
        list.map((j) => (j.id === jobId ? data.job! : j)),
      );
      if (selected?.id === jobId) setSelected(data.job);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const job = jobs.find((j) => j.id === active.id);
    if (!job) return;

    const newStage = over.id as Stage;
    if (!STAGES.includes(newStage) || job.stage === newStage) return;

    moveJob(job.id, newStage);
  }

  const jobsByStage = STAGES.reduce(
    (acc, stage) => {
      acc[stage] = jobs.filter((j) => j.stage === stage);
      return acc;
    },
    {} as Record<Stage, Job[]>,
  );

  const activeJob = activeId ? jobs.find((j) => j.id === activeId) : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white px-4 py-5 dark:border-zinc-800 dark:bg-zinc-950 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Job Application Tracker
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Import postings from a URL and track your pipeline.
            </p>
          </div>
          <JobSearch jobs={jobs} onSelect={setSelected} />
        </div>
        <div className="mt-4">
          <AddJobForm onImported={loadJobs} />
        </div>
      </header>

      {error && (
        <p className="mx-4 mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300 sm:mx-6">
          {error}
        </p>
      )}

      <DndContext
          sensors={sensors}
          onDragStart={(e) => setActiveId(String(e.active.id))}
          onDragEnd={handleDragEnd}
        >
          <div className="flex flex-1 gap-3 overflow-x-auto p-4 sm:p-6">
            {STAGES.map((stage) => (
              <StageColumn
                key={stage}
                stage={stage}
                jobs={jobsByStage[stage]}
                onOpen={setSelected}
              />
            ))}
          </div>
          <DragOverlay>
            {activeJob ? (
              <div className="w-60 opacity-90">
                <JobCard job={activeJob} onOpen={() => {}} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

      <JobDetailSheet
        job={selected}
        onClose={() => setSelected(null)}
        onUpdated={(job) => {
          setJobs((list) => list.map((j) => (j.id === job.id ? job : j)));
          setSelected(job);
        }}
        onDeleted={(id) => {
          setJobs((list) => list.filter((j) => j.id !== id));
          setSelected(null);
        }}
      />
    </div>
  );
}
