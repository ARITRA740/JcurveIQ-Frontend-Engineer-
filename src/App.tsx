import { startTransition, useState } from "react";
import { AgentRunPanel } from "./components/AgentRunPanel";
import { useMockRun } from "./hooks/useMockRun";
import runErrorFixture from "./mock/fixtures/run_error.json";
import runSuccessFixture from "./mock/fixtures/run_success.json";
import type { MockFixture } from "./types/run";

const fixtures: Record<"success" | "error", MockFixture> = {
  success: runSuccessFixture as MockFixture,
  error: runErrorFixture as MockFixture,
};

interface ActiveRun {
  fixture: MockFixture | null;
  key: number;
}

export default function App() {
  const [activeRun, setActiveRun] = useState<ActiveRun>({
    fixture: null,
    key: 0,
  });
  const { snapshot, elapsedMs } = useMockRun(activeRun.fixture, activeRun.key);
  const activeFixtureName = activeRun.fixture?.name;

  function startFixture(fixture: MockFixture) {
    startTransition(() => {
      setActiveRun({
        fixture,
        key: Date.now(),
      });
    });
  }

  return (
    <main className="min-h-screen px-4 py-6 text-slate-900 sm:px-6 lg:px-10 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="panel-surface overflow-hidden">
          <div className="grid gap-6 px-6 py-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-teal-700">
                JcurveIQ Take-Home
              </p>
              <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Agent Run Panel
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                A standalone React component that simulates a live multi-agent workflow with
                dependencies, streaming outputs, retries, cancellations, and a prominent final
                synthesis.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {["Reducer-driven state", "Parallel execution", "Backend-free demo"].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-sm font-medium text-slate-700"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-[28px] border border-slate-200 bg-slate-50/90 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                    Demo controls
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Choose a scenario and replay it as often as you want.
                  </p>
                </div>
                {activeFixtureName ? (
                  <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-medium text-teal-700">
                    {activeFixtureName}
                  </span>
                ) : null}
              </div>

              <div className="grid gap-3">
                {([
                  {
                    id: "success",
                    title: "Run success fixture",
                    description:
                      "Includes retry recovery, sufficient-data cancellation, and a completed synthesis.",
                  },
                  {
                    id: "error",
                    title: "Run error fixture",
                    description:
                      "Ends with a run-level error while one task is still active and another is blocked.",
                  },
                ] as const).map((fixtureOption) => {
                  const fixture = fixtures[fixtureOption.id];
                  const isActive = activeFixtureName === fixture.name;

                  return (
                    <button
                      key={fixtureOption.id}
                      type="button"
                      onClick={() => startFixture(fixture)}
                      className={`rounded-2xl border px-4 py-4 text-left transition ${
                        isActive
                          ? "border-slate-950 bg-slate-950 text-white"
                          : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-sm font-semibold">{fixtureOption.title}</span>
                      <span
                        className={`mt-1 block text-xs leading-5 ${
                          isActive ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {fixtureOption.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  startTransition(() => {
                    setActiveRun({
                      fixture: null,
                      key: Date.now(),
                    });
                  })
                }
                className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-200/70"
              >
                Clear panel
              </button>

              <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-4 text-sm leading-6 text-sky-900">
                Real-world note: this project intentionally stays backend-free and does not embed
                any live API keys in the client bundle.
              </div>
            </div>
          </div>
        </section>

        <AgentRunPanel snapshot={snapshot} elapsedMs={elapsedMs} />
      </div>
    </main>
  );
}
