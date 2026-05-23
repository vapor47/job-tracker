"use client";

import { useState } from "react";

import { STAGES, STAGE_LABELS, type Job, type Stage } from "@/lib/types";

type Props = {
  job: Job | null;
  onClose: () => void;
  onUpdated: (job: Job) => void;
  onDeleted: (id: string) => void;
};

function JobDetailContent({
  job,
  onClose,
  onUpdated,
  onDeleted,
}: {
  job: Job;
  onClose: () => void;
  onUpdated: (job: Job) => void;
  onDeleted: (id: string) => void;
}) {
  const [notes, setNotes] = useState(job.notes ?? "");
  const [stage, setStage] = useState<Stage>(job.stage);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function saveNotes() {
    if (notes === (job.notes ?? "")) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = (await res.json()) as { job?: Job; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      if (data.job) onUpdated(data.job);
    } finally {
      setSaving(false);
    }
  }

  async function changeStage(newStage: Stage) {
    setStage(newStage);
    const res = await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    });
    const data = (await res.json()) as { job?: Job; error?: string };
    if (!res.ok) {
      setStage(job.stage);
      return;
    }
    if (data.job) onUpdated(data.job);
  }

  async function handleDelete() {
    if (!confirm("Delete this job?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      onDeleted(job.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-200 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {job.company}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{job.title}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          ✕
        </button>
      </header>

      <div className="flex flex-1 flex-col gap-5 p-5">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500">
            Stage
          </label>
          <select
            value={stage}
            onChange={(e) => changeStage(e.target.value as Stage)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          {job.payRange && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
              {job.payRange}
            </span>
          )}
          {job.level && (
            <span className="rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">
              {job.level}
            </span>
          )}
          {job.location && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
              {job.location}
            </span>
          )}
        </div>

        {job.description && (
          <div>
            <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
              Description
            </h3>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {job.description}
            </p>
          </div>
        )}

        <div>
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            View original posting →
          </a>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={saveNotes}
            rows={4}
            placeholder="Interview notes, contacts, etc."
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
          {saving && <p className="mt-1 text-xs text-zinc-400">Saving…</p>}
        </div>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="mt-auto rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
        >
          {deleting ? "Deleting…" : "Delete job"}
        </button>
      </div>
    </>
  );
}

export function JobDetailSheet({
  job,
  onClose,
  onUpdated,
  onDeleted,
}: Props) {
  if (!job) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-label="Close"
      />
      <aside className="relative flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white shadow-xl dark:bg-zinc-900">
        <JobDetailContent
          key={job.id}
          job={job}
          onClose={onClose}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
        />
      </aside>
    </div>
  );
}
