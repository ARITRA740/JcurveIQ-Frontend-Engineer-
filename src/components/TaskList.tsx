import type { TaskState } from "../types/run";
import { TaskCard } from "./TaskCard";

interface TaskListProps {
  tasks: Record<string, TaskState>;
  taskOrder: string[];
}

type TaskBlock =
  | {
      type: "single";
      tasks: TaskState[];
    }
  | {
      type: "parallel";
      groupId: string;
      tasks: TaskState[];
    };

function buildBlocks(tasks: Record<string, TaskState>, taskOrder: string[]) {
  const blocks: TaskBlock[] = [];
  let index = 0;

  while (index < taskOrder.length) {
    const task = tasks[taskOrder[index]];

    if (!task) {
      index += 1;
      continue;
    }

    if (task.parallelGroup) {
      const tasksInBlock: TaskState[] = [];
      const groupId = task.parallelGroup;

      while (index < taskOrder.length) {
        const currentTask = tasks[taskOrder[index]];

        if (!currentTask || currentTask.parallelGroup !== groupId) {
          break;
        }

        tasksInBlock.push(currentTask);
        index += 1;
      }

      blocks.push({
        type: "parallel",
        groupId,
        tasks: tasksInBlock,
      });
      continue;
    }

    blocks.push({
      type: "single",
      tasks: [task],
    });
    index += 1;
  }

  return blocks;
}

export function TaskList({ tasks, taskOrder }: TaskListProps) {
  const blocks = buildBlocks(tasks, taskOrder);

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            Task execution
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            Execution graph
          </h2>
        </div>
        <p className="text-sm text-slate-500">{taskOrder.length} scheduled task(s)</p>
      </div>

      {blocks.map((block, blockIndex) =>
        block.type === "parallel" ? (
          <section
            key={`${block.groupId}-${blockIndex}`}
            className="rounded-[28px] border border-sky-200/80 bg-gradient-to-br from-sky-50/90 via-white to-teal-50/70 p-4 sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                  Parallel group
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  These tasks were eligible to execute side by side.
                </p>
              </div>
              <span className="rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-sm font-medium text-sky-700">
                {block.tasks.length} concurrent lanes
              </span>
            </div>

            <div className="grid gap-4 xl:grid-cols-3">
              {block.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  dependencies={task.dependsOn.map((dependencyId) => {
                    const dependency = tasks[dependencyId];

                    return {
                      id: dependencyId,
                      label: dependency?.label ?? dependencyId,
                      status: dependency?.status ?? "pending",
                    };
                  })}
                />
              ))}
            </div>
          </section>
        ) : (
          <TaskCard
            key={block.tasks[0].id}
            task={block.tasks[0]}
            dependencies={block.tasks[0].dependsOn.map((dependencyId) => {
              const dependency = tasks[dependencyId];

              return {
                id: dependencyId,
                label: dependency?.label ?? dependencyId,
                status: dependency?.status ?? "pending",
              };
            })}
          />
        ),
      )}
    </section>
  );
}
