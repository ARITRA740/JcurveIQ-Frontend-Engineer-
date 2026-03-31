# DECISIONS

## 1. Agent thoughts display

Decision:
Agent thoughts are shown in collapsible sections, with coordinator thoughts separated near the top and task-specific thoughts tucked inside each task card.

Reasoning:
The assignment asks for thoughts without overwhelming non-technical users. Collapsible disclosure keeps the main surface focused on status, outputs, and the final brief, while still making reasoning available for inspection.

What would change my mind:
If the target audience were primarily operators or prompt engineers, I would likely make thoughts visible inline by default and enrich them with timestamps and confidence signals.

## 2. Parallel task visualization

Decision:
Tasks that share `parallel_group` are rendered together inside a distinct parallel lane container with a gradient treatment and side-by-side cards.

Reasoning:
This makes concurrency obvious at a glance without introducing a heavier node-link diagram. The grouping also preserves execution order because the parallel block appears only after upstream dependencies finish.

What would change my mind:
If runs contained dozens of tasks or multiple nested branches, I would move to a timeline or DAG-style visualization with edge rendering and zoom controls.

## 3. Partial outputs handling

Decision:
Each task stores streamed outputs as an ordered list, with partial chunks shown in a streaming section and the latest final chunk elevated into its own success-styled callout.

Reasoning:
That keeps the live feel of streaming while preserving clarity once the task converges. Users can still inspect the earlier partials without confusing them for the final answer.

What would change my mind:
If outputs were much longer or token-level, I would switch to a diff-style or progressively replaced transcript view instead of stacking multiple paragraphs.

## 4. Cancelled state UX

Decision:
`reason = sufficient_data` is treated as a neutral-positive state with blue styling and explanatory copy, not as an error.

Reasoning:
This reflects the semantics of the cancellation: the system chose to stop because more work would have been redundant, which is a productive optimization rather than a failure.

What would change my mind:
If cancellation reasons were mixed and sometimes user-visible risk signals, I would break cancelled states into separate semantic variants with stronger labels and filtering.

## 5. Dependency handling

Decision:
Dependencies are modeled directly in task state, surfaced as badges on each card, and respected in fixture ordering so the UI never suggests a task began before prerequisites were ready.

Reasoning:
The badge approach keeps the interface lightweight while still explaining why some tasks remain pending. It also pairs well with the reducer pattern, where scheduled tasks can exist before they start.

What would change my mind:
If users needed to debug orchestration problems frequently, I would add a dedicated dependency map or interactive graph overlay to inspect blocked paths more explicitly.
