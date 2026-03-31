import type { RunStatus, TaskStatus, ToolCallStatus } from "../types/run";

export function formatElapsed(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function formatStatusLabel(status: RunStatus | TaskStatus | ToolCallStatus) {
  return status.replace("_", " ");
}

export function formatQualityScore(score?: number) {
  if (score == null) {
    return null;
  }

  return `${Math.round(score * 100)}% quality`;
}

export function getStatusClasses(status: RunStatus | TaskStatus | ToolCallStatus) {
  switch (status) {
    case "complete":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "failed":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "running":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "cancelled":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "pending":
    case "idle":
      return "border-slate-200 bg-slate-100 text-slate-600";
    default:
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

export function getDotClasses(status: RunStatus | TaskStatus | ToolCallStatus) {
  switch (status) {
    case "complete":
      return "bg-emerald-500";
    case "failed":
      return "bg-rose-500";
    case "running":
      return "bg-amber-500 animate-glow";
    case "cancelled":
      return "bg-sky-500";
    default:
      return "bg-slate-400";
  }
}

export function formatTaskStatus(taskStatus: TaskStatus, reason?: string) {
  if (taskStatus === "cancelled" && reason === "sufficient_data") {
    return "cancelled with enough data";
  }

  return formatStatusLabel(taskStatus);
}
