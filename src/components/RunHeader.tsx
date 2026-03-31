import type { RunState } from "../types/run";
import {
  formatElapsed,
  formatStatusLabel,
  getDotClasses,
  getStatusClasses,
} from "./presentation";

interface RunHeaderProps {
  fixtureName?: string;
  run: RunState;
  elapsedMs: number;
}

export function RunHeader({ fixtureName, run, elapsedMs }: RunHeaderProps) {
  return (
    <section className="panel-surface animate-rise overflow-hidden">
      <div className="border-b border-slate-200/80 px-6 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              <span>Agent run</span>
              {fixtureName ? (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] tracking-[0.18em] text-slate-600">
                  {fixtureName}
                </span>
              ) : null}
            </div>
            <div className="max-w-3xl">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                {run.query || "No query loaded"}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Designed to feel like a live analyst workflow, not a static task dump.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[320px]">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Run status
              </p>
              <div className="mt-3 flex items-center gap-3">
                <span className={`status-dot ${getDotClasses(run.status)}`} />
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ${getStatusClasses(
                    run.status,
                  )}`}
                >
                  {formatStatusLabel(run.status)}
                </span>
              </div>
              {run.errorMessage ? (
                <p className="mt-3 text-sm text-rose-700">{run.errorMessage}</p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Elapsed
              </p>
              <p className="mt-3 font-mono text-3xl font-semibold text-slate-950">
                {formatElapsed(elapsedMs)}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {run.status === "running"
                  ? "Timer updates while events stream in."
                  : "Timer freezes when the run reaches a terminal state."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
