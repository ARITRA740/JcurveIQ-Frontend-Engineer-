import type { AgentRunSnapshot } from "../types/run";
import { FinalOutputPanel } from "./FinalOutputPanel";
import { RunInsightsPanel } from "./RunInsightsPanel";
import { RunHeader } from "./RunHeader";
import { TaskList } from "./TaskList";

interface AgentRunPanelProps {
  snapshot: AgentRunSnapshot;
  elapsedMs: number;
}

function EmptyState() {
  return (
    <section className="panel-surface animate-rise overflow-hidden">
      <div className="grid gap-6 px-6 py-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            No active run
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            Launch a fixture to watch the workflow stream in live.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            The panel is built to surface the answer first, then reveal how agents, tool calls,
            dependencies, and retries contributed to it. Start a scenario above to see the state
            model update in real time.
          </p>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-slate-50/90 p-5">
          <div className="space-y-3">
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/90 px-4 py-4 text-sm text-slate-500">
              Run header with live timer and status.
            </div>
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/90 px-4 py-4 text-sm text-slate-500">
              Parallel task lanes with dependencies and retries.
            </div>
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/90 px-4 py-4 text-sm text-slate-500">
              Final synthesis panel with summary and citations.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AgentRunPanel({ snapshot, elapsedMs }: AgentRunPanelProps) {
  if (snapshot.run.status === "idle") {
    return <EmptyState />;
  }

  return (
    <div className="space-y-6">
      <RunHeader fixtureName={snapshot.fixtureName} run={snapshot.run} elapsedMs={elapsedMs} />

      {snapshot.runThoughts.length > 0 ? (
        <section className="panel-surface animate-rise overflow-hidden">
          <div className="px-6 py-5">
            <details>
              <summary className="cursor-pointer list-none text-sm font-semibold text-slate-700">
                Coordinator notes
              </summary>
              <div className="mt-4 space-y-3">
                {snapshot.runThoughts.map((thought) => (
                  <article
                    key={thought.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      {thought.agentName}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{thought.thought}</p>
                  </article>
                ))}
              </div>
            </details>
          </div>
        </section>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr] xl:items-start">
        <TaskList tasks={snapshot.tasks} taskOrder={snapshot.taskOrder} />
        <div className="space-y-6 xl:sticky xl:top-6">
          <FinalOutputPanel finalOutput={snapshot.finalOutput} run={snapshot.run} />
          <RunInsightsPanel snapshot={snapshot} />
        </div>
      </div>
    </div>
  );
}
