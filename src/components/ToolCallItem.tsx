import type { ToolCallState } from "../types/run";
import { formatStatusLabel, getStatusClasses } from "./presentation";

interface ToolCallItemProps {
  toolCall: ToolCallState;
}

export function ToolCallItem({ toolCall }: ToolCallItemProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white/90 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-semibold text-slate-900">
            {toolCall.toolName}
          </p>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
            Tool call
          </p>
        </div>

        <span
          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
            toolCall.status,
          )}`}
        >
          {formatStatusLabel(toolCall.status)}
        </span>
      </div>

      <div className="mt-4 space-y-3 text-sm text-slate-600">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Input
          </p>
          <p className="mt-1 leading-6">{toolCall.inputSummary}</p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Output
          </p>
          <p className="mt-1 leading-6">
            {toolCall.outputSummary ?? "Waiting for tool result."}
          </p>
        </div>
      </div>
    </article>
  );
}
