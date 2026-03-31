import type { AgentRunSnapshot, TaskState } from "../types/run";
import { formatStatusLabel, getStatusClasses } from "./presentation";

interface RunInsightsPanelProps {
  snapshot: AgentRunSnapshot;
}

function isTerminal(status: TaskState["status"]) {
  return status === "complete" || status === "failed" || status === "cancelled";
}

export function RunInsightsPanel({ snapshot }: RunInsightsPanelProps) {
  const orderedTasks = snapshot.taskOrder
    .map((taskId) => snapshot.tasks[taskId])
    .filter((task): task is TaskState => Boolean(task));

  const totalTasks = orderedTasks.length;
  const completedTasks = orderedTasks.filter((task) => task.status === "complete").length;
  const activeTasks = orderedTasks.filter((task) => task.status === "running").length;
  const blockedTasks = orderedTasks.filter((task) => task.status === "pending").length;
  const impactedTasks = orderedTasks.filter((task) => task.status === "failed").length;
  const terminalTasks = orderedTasks.filter((task) => isTerminal(task.status)).length;
  const progress = totalTasks === 0 ? 0 : Math.round((terminalTasks / totalTasks) * 100);
  const blockedTaskList = orderedTasks.filter((task) => task.status === "pending");
  const activeTaskList = orderedTasks.filter((task) => task.status === "running");

  return (
    <section className="panel-surface animate-rise overflow-hidden">
      <div className="border-b border-slate-200/80 px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
          Run insights
        </p>
        <div className="mt-3 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Execution health
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              A compact operator view of throughput, blocked work, and where attention is needed.
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Progress
            </p>
            <p className="text-3xl font-semibold text-slate-950">{progress}%</p>
          </div>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-500 via-sky-500 to-slate-950 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid gap-3 px-6 py-5 sm:grid-cols-2">
        {[
          { label: "Completed", value: completedTasks, tone: "border-emerald-200 bg-emerald-50 text-emerald-700" },
          { label: "Active", value: activeTasks, tone: "border-amber-200 bg-amber-50 text-amber-700" },
          { label: "Blocked", value: blockedTasks, tone: "border-slate-200 bg-slate-50 text-slate-700" },
          { label: "Failures", value: impactedTasks, tone: "border-rose-200 bg-rose-50 text-rose-700" },
        ].map((metric) => (
          <article key={metric.label} className={`rounded-2xl border p-4 ${metric.tone}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70">
              {metric.label}
            </p>
            <p className="mt-2 text-3xl font-semibold">{metric.value}</p>
          </article>
        ))}
      </div>

      <div className="space-y-4 border-t border-slate-200/80 px-6 py-5">
        {activeTaskList.length > 0 ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Active now
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {activeTaskList.map((task) => (
                <span
                  key={task.id}
                  className={`inline-flex rounded-full border px-3 py-1 text-sm font-medium ${getStatusClasses(
                    task.status,
                  )}`}
                >
                  {task.label}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {blockedTaskList.length > 0 ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Waiting on dependencies
            </p>
            <div className="mt-3 space-y-3">
              {blockedTaskList.map((task) => (
                <article
                  key={task.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">{task.label}</p>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                        task.status,
                      )}`}
                    >
                      {formatStatusLabel(task.status)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Waiting for {task.dependsOn.join(", ")} to finish before this task can start.
                  </p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
