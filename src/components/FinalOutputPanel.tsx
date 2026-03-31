import type { FinalOutput, RunState } from "../types/run";
import { getStatusClasses } from "./presentation";

interface FinalOutputPanelProps {
  finalOutput?: FinalOutput;
  run: RunState;
}

export function FinalOutputPanel({ finalOutput, run }: FinalOutputPanelProps) {
  return (
    <aside className="panel-surface animate-rise h-fit overflow-hidden">
      <div className="bg-slate-950 px-6 py-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">
          Final synthesis
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight">
          {finalOutput ? "Ready for the analyst" : "Awaiting synthesis"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          The panel keeps the answer prominent while the task-by-task evidence stays inspectable below.
        </p>
      </div>

      <div className="space-y-5 px-6 py-5">
        {finalOutput ? (
          <>
            <p className="text-sm leading-7 text-slate-700">{finalOutput.summary}</p>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Citations
              </p>
              {finalOutput.citations.map((citation) => (
                <article
                  key={citation.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4"
                >
                  <p className="font-semibold text-slate-900">{citation.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{citation.source}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{citation.note}</p>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-5">
            <p className="text-sm leading-6 text-slate-600">
              {run.status === "running"
                ? "Specialist agents are still gathering evidence. The final synthesis will appear here as soon as the synthesis task completes."
                : run.status === "failed"
                  ? "This run ended before the synthesis task could finish, so no final brief was produced."
                  : "Start a fixture to watch the synthesis panel fill in from a live stream."}
            </p>

            <div className="mt-4">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-sm font-medium ${getStatusClasses(
                  run.status,
                )}`}
              >
                {run.status === "failed" ? "Run failed" : run.status === "running" ? "Synthesizing" : "Idle"}
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
