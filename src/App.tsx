import { useState } from "react";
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

  function startFixture(fixture: MockFixture) {
    setActiveRun({
      fixture,
      key: Date.now(),
    });
  }

  return (
    <main className="min-h-screen px-4 py-6 text-slate-900 sm:px-6 lg:px-10 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="panel-surface overflow-hidden">
          <div className="grid gap-6 px-6 py-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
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
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-slate-50/90 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                Demo controls
              </p>
              <div className="mt-4 grid gap-3">
                <button
                  type="button"
                  onClick={() => startFixture(fixtures.success)}
                  className="rounded-2xl bg-slate-950 px-4 py-3 text-left text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Run success fixture
                  <span className="mt-1 block text-xs font-normal text-slate-300">
                    Includes retry recovery, sufficient-data cancellation, and final synthesis.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => startFixture(fixtures.error)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-900 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Run error fixture
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    Ends with a run-level error while one task is still active and one is blocked.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveRun({
                      fixture: null,
                      key: Date.now(),
                    })
                  }
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                >
                  Clear panel
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    Return to the empty state.
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <AgentRunPanel snapshot={snapshot} elapsedMs={elapsedMs} />
      </div>
    </main>
  );
}
