import type { OutputChunk } from "../types/run";

interface OutputStreamProps {
  outputs: OutputChunk[];
}

export function OutputStream({ outputs }: OutputStreamProps) {
  if (outputs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-5 text-sm text-slate-500">
        No streamed output yet.
      </div>
    );
  }

  const partials = outputs.filter((chunk) => !chunk.isFinal);
  const finalChunk = [...outputs].reverse().find((chunk) => chunk.isFinal);

  return (
    <div className="space-y-3">
      {partials.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Streaming output
          </p>
          <div className="mt-3 space-y-2">
            {partials.map((chunk) => (
              <p
                key={chunk.id}
                className="rounded-2xl border border-white bg-white/90 px-3 py-2 text-sm leading-6 text-slate-600"
              >
                {chunk.content}
              </p>
            ))}
          </div>
        </div>
      ) : null}

      {finalChunk ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
            Final task output
          </p>
          <p className="mt-3 text-sm leading-6 text-emerald-950">{finalChunk.content}</p>
        </div>
      ) : null}
    </div>
  );
}
