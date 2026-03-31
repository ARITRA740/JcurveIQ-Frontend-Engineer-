export type RunStatus = "idle" | "running" | "complete" | "failed";

export type TaskStatus =
  | "pending"
  | "running"
  | "complete"
  | "failed"
  | "cancelled";

export type ToolCallStatus = "running" | "complete" | "failed";

export interface Citation {
  id: string;
  title: string;
  source: string;
  note: string;
}

export interface FinalOutput {
  summary: string;
  citations: Citation[];
}

export interface ThoughtItem {
  id: string;
  agentName: string;
  thought: string;
  receivedAt: number;
}

export interface OutputChunk {
  id: string;
  content: string;
  isFinal: boolean;
  receivedAt: number;
}

export interface LifecycleEntry {
  id: string;
  status: TaskStatus;
  attempt: number;
  message?: string;
  reason?: string;
  receivedAt: number;
}

export interface ToolCallState {
  id: string;
  toolName: string;
  inputSummary: string;
  outputSummary?: string;
  status: ToolCallStatus;
  receivedAt: number;
}

export interface TaskState {
  id: string;
  label: string;
  agentName: string;
  status: TaskStatus;
  parallelGroup?: string;
  dependsOn: string[];
  message?: string;
  reason?: string;
  qualityScore?: number;
  attempts: number;
  thoughts: ThoughtItem[];
  outputs: OutputChunk[];
  lifecycle: LifecycleEntry[];
  toolCalls: Record<string, ToolCallState>;
  toolCallOrder: string[];
  firstSeenAt: number;
  startedAt?: number;
  endedAt?: number;
}

export interface RunState {
  id?: string;
  query: string;
  status: RunStatus;
  startedAt?: number;
  endedAt?: number;
  errorMessage?: string;
}

export interface AgentRunSnapshot {
  fixtureName?: string;
  run: RunState;
  tasks: Record<string, TaskState>;
  taskOrder: string[];
  runThoughts: ThoughtItem[];
  finalOutput?: FinalOutput;
}

export interface TaskScheduledEvent {
  type: "task_scheduled";
  task_id: string;
  label: string;
  agent_name: string;
  parallel_group?: string;
  depends_on?: string[];
}

export interface RunStartedEvent {
  type: "run_started";
  run_id: string;
  query: string;
}

export interface AgentThoughtEvent {
  type: "agent_thought";
  id: string;
  agent_name: string;
  thought: string;
  task_id?: string;
}

export interface TaskStartedEvent {
  type: "task_started";
  task_id: string;
  label?: string;
  agent_name?: string;
  parallel_group?: string;
  depends_on?: string[];
  attempt?: number;
  message?: string;
}

export interface TaskStatusEvent {
  type: "task_status";
  task_id: string;
  status: Exclude<TaskStatus, "pending">;
  attempt?: number;
  message?: string;
  reason?: string;
  quality_score?: number;
}

export interface ToolCallEvent {
  type: "tool_call";
  task_id: string;
  tool_call_id: string;
  tool_name: string;
  input_summary: string;
}

export interface ToolResultEvent {
  type: "tool_result";
  task_id: string;
  tool_call_id: string;
  output_summary: string;
  success: boolean;
}

export interface PartialOutputEvent {
  type: "partial_output";
  task_id: string;
  output_id: string;
  content: string;
  is_final: boolean;
}

export interface FinalOutputEvent {
  type: "final_output";
  summary: string;
  citations: Citation[];
}

export interface RunCompleteEvent {
  type: "run_complete";
}

export interface RunErrorEvent {
  type: "run_error";
  message: string;
}

export type MockEvent =
  | RunStartedEvent
  | TaskScheduledEvent
  | AgentThoughtEvent
  | TaskStartedEvent
  | TaskStatusEvent
  | ToolCallEvent
  | ToolResultEvent
  | PartialOutputEvent
  | FinalOutputEvent
  | RunCompleteEvent
  | RunErrorEvent;

export interface TimedMockEvent {
  delay_ms: number;
  event: MockEvent;
}

export interface MockFixture {
  name: string;
  description: string;
  events: TimedMockEvent[];
}
