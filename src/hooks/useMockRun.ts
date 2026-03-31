import { useEffect, useReducer, useState } from "react";
import { createMockEmitter } from "../mock/emitter";
import type {
  AgentRunSnapshot,
  MockEvent,
  MockFixture,
  TaskState,
  ThoughtItem,
  ToolCallState,
} from "../types/run";

const initialSnapshot: AgentRunSnapshot = {
  run: {
    query: "",
    status: "idle",
  },
  tasks: {},
  taskOrder: [],
  runThoughts: [],
};

type ReducerAction =
  | { type: "reset"; fixtureName?: string }
  | { type: "event"; event: MockEvent; receivedAt: number };

function ensureTask(
  state: AgentRunSnapshot,
  taskId: string,
  receivedAt: number,
  overrides?: Partial<TaskState>,
) {
  if (state.tasks[taskId]) {
    state.tasks[taskId] = {
      ...state.tasks[taskId],
      ...overrides,
    };

    return state.tasks[taskId];
  }

  const createdTask: TaskState = {
    id: taskId,
    label: overrides?.label ?? taskId,
    agentName: overrides?.agentName ?? "Unknown agent",
    status: overrides?.status ?? "pending",
    parallelGroup: overrides?.parallelGroup,
    dependsOn: overrides?.dependsOn ?? [],
    message: overrides?.message,
    reason: overrides?.reason,
    qualityScore: overrides?.qualityScore,
    attempts: overrides?.attempts ?? 0,
    thoughts: [],
    outputs: [],
    lifecycle: [],
    toolCalls: {},
    toolCallOrder: [],
    firstSeenAt: receivedAt,
    startedAt: overrides?.startedAt,
    endedAt: overrides?.endedAt,
  };

  state.tasks[taskId] = createdTask;
  state.taskOrder.push(taskId);

  return createdTask;
}

function reducer(state: AgentRunSnapshot, action: ReducerAction): AgentRunSnapshot {
  if (action.type === "reset") {
    return {
      ...initialSnapshot,
      fixtureName: action.fixtureName,
    };
  }

  const nextState: AgentRunSnapshot = {
    ...state,
    run: { ...state.run },
    tasks: { ...state.tasks },
    taskOrder: [...state.taskOrder],
    runThoughts: [...state.runThoughts],
    finalOutput: state.finalOutput,
  };

  const { event, receivedAt } = action;

  switch (event.type) {
    case "run_started": {
      nextState.run = {
        id: event.run_id,
        query: event.query,
        status: "running",
        startedAt: receivedAt,
      };
      return nextState;
    }
    case "task_scheduled": {
      ensureTask(nextState, event.task_id, receivedAt, {
        label: event.label,
        agentName: event.agent_name,
        parallelGroup: event.parallel_group,
        dependsOn: event.depends_on ?? [],
        status: "pending",
      });
      return nextState;
    }
    case "agent_thought": {
      const thought: ThoughtItem = {
        id: event.id,
        agentName: event.agent_name,
        thought: event.thought,
        receivedAt,
      };

      if (event.task_id) {
        const task = ensureTask(nextState, event.task_id, receivedAt);
        task.thoughts = [...task.thoughts, thought];
      } else {
        nextState.runThoughts = [...nextState.runThoughts, thought];
      }

      return nextState;
    }
    case "task_started": {
      const task = ensureTask(nextState, event.task_id, receivedAt, {
        label: event.label ?? nextState.tasks[event.task_id]?.label,
        agentName: event.agent_name ?? nextState.tasks[event.task_id]?.agentName,
        parallelGroup:
          event.parallel_group ?? nextState.tasks[event.task_id]?.parallelGroup,
        dependsOn: event.depends_on ?? nextState.tasks[event.task_id]?.dependsOn ?? [],
      });

      task.status = "running";
      task.message = event.message;
      task.reason = undefined;
      task.attempts = Math.max(task.attempts, event.attempt ?? 1);
      task.startedAt ??= receivedAt;
      task.endedAt = undefined;
      task.lifecycle = [
        ...task.lifecycle,
        {
          id: `${event.task_id}-${task.lifecycle.length + 1}`,
          status: "running",
          attempt: event.attempt ?? task.attempts,
          message: event.message,
          receivedAt,
        },
      ];

      return nextState;
    }
    case "task_status": {
      const task = ensureTask(nextState, event.task_id, receivedAt);
      task.status = event.status;
      task.message = event.message;
      task.reason = event.reason;
      task.attempts = Math.max(task.attempts, event.attempt ?? (task.attempts || 1));
      task.qualityScore = event.quality_score ?? task.qualityScore;

      if (
        event.status === "complete" ||
        event.status === "cancelled" ||
        event.status === "failed"
      ) {
        task.endedAt = receivedAt;
      } else {
        task.endedAt = undefined;
      }

      task.lifecycle = [
        ...task.lifecycle,
        {
          id: `${event.task_id}-${task.lifecycle.length + 1}`,
          status: event.status,
          attempt: event.attempt ?? (task.attempts || 1),
          message: event.message,
          reason: event.reason,
          receivedAt,
        },
      ];

      return nextState;
    }
    case "tool_call": {
      const task = ensureTask(nextState, event.task_id, receivedAt);
      const toolCall: ToolCallState = {
        id: event.tool_call_id,
        toolName: event.tool_name,
        inputSummary: event.input_summary,
        status: "running",
        receivedAt,
      };

      task.toolCalls = {
        ...task.toolCalls,
        [event.tool_call_id]: toolCall,
      };

      if (!task.toolCallOrder.includes(event.tool_call_id)) {
        task.toolCallOrder = [...task.toolCallOrder, event.tool_call_id];
      }

      return nextState;
    }
    case "tool_result": {
      const task = ensureTask(nextState, event.task_id, receivedAt);
      const existingToolCall = task.toolCalls[event.tool_call_id];

      if (!existingToolCall) {
        return nextState;
      }

      task.toolCalls = {
        ...task.toolCalls,
        [event.tool_call_id]: {
          ...existingToolCall,
          status: event.success ? "complete" : "failed",
          outputSummary: event.output_summary,
        },
      };

      return nextState;
    }
    case "partial_output": {
      const task = ensureTask(nextState, event.task_id, receivedAt);
      task.outputs = [
        ...task.outputs,
        {
          id: event.output_id,
          content: event.content,
          isFinal: event.is_final,
          receivedAt,
        },
      ];
      return nextState;
    }
    case "final_output": {
      nextState.finalOutput = {
        summary: event.summary,
        citations: event.citations,
      };
      return nextState;
    }
    case "run_complete": {
      nextState.run = {
        ...nextState.run,
        status: "complete",
        endedAt: receivedAt,
        errorMessage: undefined,
      };
      return nextState;
    }
    case "run_error": {
      nextState.run = {
        ...nextState.run,
        status: "failed",
        endedAt: receivedAt,
        errorMessage: event.message,
      };
      return nextState;
    }
    default: {
      return nextState;
    }
  }
}

export function useMockRun(
  fixture: MockFixture | null,
  runKey: number,
): {
  snapshot: AgentRunSnapshot;
  elapsedMs: number;
} {
  const [snapshot, dispatch] = useReducer(reducer, initialSnapshot);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!fixture) {
      dispatch({ type: "reset" });
      return undefined;
    }

    dispatch({ type: "reset", fixtureName: fixture.name });
    const emitter = createMockEmitter(fixture);
    const unsubscribe = emitter.subscribe((event) => {
      dispatch({ type: "event", event, receivedAt: Date.now() });
    });

    emitter.start();

    return () => {
      unsubscribe();
      emitter.stop();
    };
  }, [fixture, runKey]);

  useEffect(() => {
    if (snapshot.run.status !== "running" || !snapshot.run.startedAt) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => {
      window.clearInterval(timer);
    };
  }, [snapshot.run.startedAt, snapshot.run.status]);

  const elapsedMs =
    snapshot.run.startedAt == null
      ? 0
      : (snapshot.run.endedAt ?? now) - snapshot.run.startedAt;

  return { snapshot, elapsedMs };
}
