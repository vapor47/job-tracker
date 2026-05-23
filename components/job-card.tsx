"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

import { STAGE_LABELS, type Job } from "@/lib/types";

type Props = {
  job: Job;
  onOpen: (job: Job) => void;
};

export function JobCard({ job, onOpen }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: job.id });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`cursor-grab rounded-lg border border-zinc-200 bg-white p-3 shadow-sm transition active:cursor-grabbing dark:border-zinc-700 dark:bg-zinc-800 ${
        isDragging ? "opacity-50 shadow-md ring-2 ring-blue-500" : ""
      }`}
      {...listeners}
      {...attributes}
      onClick={() => onOpen(job)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(job);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <p className="font-semibold text-zinc-900 dark:text-zinc-100">
        {job.company}
      </p>
      <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
        {job.title}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        {job.level && (
          <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
            {job.level}
          </span>
        )}
        {job.payRange && (
          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            {job.payRange}
          </span>
        )}
        {job.location && (
          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
            {job.location}
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-zinc-400">
        {STAGE_LABELS[job.stage]}
      </p>
    </div>
  );
}
