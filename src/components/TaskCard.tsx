import { useEffect, useState } from "react";
import type { LifecycleEntry, TaskState, TaskStatus } from "../types/run";
import { OutputStream } from "./OutputStream";
import { ToolCallItem } from "./ToolCallItem";
import {
  formatQualityScore,
  formatTaskStatus,
  formatStatusLabel,
  getDotClasses,
  getStatusClasses,
} from "./presentation";

interface TaskDependencyInfo {
  id: string;
  label: string;
  status: TaskStatus;
}

interface TaskCardProps {
  task: TaskState;
  dependencies: TaskDependencyInfo[];
}

function compactLifecycle(lifecycle: LifecycleEntry[]) {
  return lifecycle.filter((entry, index) => {
    const previous = lifecycle[index - 1];
    return !previous || previous.status !== entry.status || previous.attempt !== entry.attempt;
  });
}

function shouldAutoExpand(status: TaskStatus) {
  return status === "pending" || status === "running" || status === "failed";
}

export function TaskCard({ task, dependencies }: TaskCardProps) {
  const toolCalls = task.toolCallOrder.map((toolId) => task.toolCalls[toolId]);
  const lifecycle = compactLifecycle(task.lifecycle);
  const recoveredFailure =
    lifecycle.some((entry) => entry.status === "failed") && task.status !== "failed";
  const qualityLabel = formatQualityScore(task.qualityScore);
  const cancelledForEnoughData =
    task.status === "cancelled" && task.reason === "sufficient_data";
  const blockedDependencies = dependencies.filter(
    (dependency) => dependency.status !== "complete" && dependency.status !== "cancelled",
  );
  const [isExpanded, setIsExpanded] = useState(shouldAutoExpand(task.status));

  useEffect(() => {
    if (shouldAutoExpand(task.status)) {
      setIsExpanded(true);
    }
  }, [task.status]);

  return (
    <article className="panel-surface animate-rise overflow-hidden">
      <div className="border-b border-slate-200/80 px-5 py-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className={`status-dot ${getDotClasses(task.status)}`} />
                <h3 className="text-lg font-semibold text-slate-950">{task.label}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span>{task.agentName}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-sm font-medium ${getStatusClasses(
                  task.status,
                )}`}
              >
                {formatTaskStatus(task.status, task.reason)}
              </span>
              {qualityLabel ? (
                <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-medium text-slate-700">
                  {qualityLabel}
                </span>
              ) : null}
              {task.attempts > 1 ? (
                <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-medium text-slate-700">
                  Attempt {task.attempts}
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => setIsExpanded((current) => !current)}
                className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                {isExpanded ? "Collapse" : "Expand"}
              </button>
            </div>
          </div>

          {task.message ? (
            <p className="text-sm leading-6 text-slate-600">{task.message}</p>
          ) : null}

          {dependencies.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {dependencies.map((dependency) => (
                <span
                  key={dependency.id}
                  className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                    dependency.status,
                  )}`}
                >
                  {dependency.label} - {formatStatusLabel(dependency.status)}
                </span>
              ))}
            </div>
          ) : null}

          {task.status === "pending" && blockedDependencies.length > 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              Blocked until {blockedDependencies.map((dependency) => dependency.label).join(", ")}{" "}
              finish.
            </div>
          ) : null}

          {recoveredFailure ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              This task recovered after a failure before reaching its final state.
            </div>
          ) : null}

          {cancelledForEnoughData ? (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              Stopped intentionally because enough corroborating evidence was already available.
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {lifecycle.map((entry) => (
              <span
                key={entry.id}
                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                  entry.status,
                )}`}
              >
                {entry.status}
              </span>
            ))}
          </div>
        </div>
      </div>

      {isExpanded ? (
        <div className="space-y-5 px-5 py-5">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Tool activity
              </p>
              <p className="text-xs text-slate-400">{toolCalls.length} call(s)</p>
            </div>
            <div className="space-y-3">
              {toolCalls.length > 0 ? (
                toolCalls.map((toolCall) => <ToolCallItem key={toolCall.id} toolCall={toolCall} />)
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-5 text-sm text-slate-500">
                  No tools invoked yet.
                </div>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Outputs
            </p>
            <OutputStream outputs={task.outputs} />
          </section>

          {task.thoughts.length > 0 ? (
            <details className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
              <summary className="cursor-pointer list-none text-sm font-semibold text-slate-700">
                Agent notes
              </summary>
              <div className="mt-3 space-y-3">
                {task.thoughts.map((thought) => (
                  <p
                    key={thought.id}
                    className="rounded-2xl border border-white bg-white/90 px-3 py-3 text-sm leading-6 text-slate-600"
                  >
                    {thought.thought}
                  </p>
                ))}
              </div>
            </details>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-3 px-5 py-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              Tools
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{toolCalls.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              Outputs
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{task.outputs.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              Notes
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{task.thoughts.length}</p>
          </div>
        </div>
      )}
    </article>
  );
}
