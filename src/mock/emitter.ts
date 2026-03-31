import type { MockEvent, MockFixture } from "../types/run";

type EventListener = (event: MockEvent) => void;

export function createMockEmitter(fixture: MockFixture) {
  const listeners = new Set<EventListener>();
  const timers: number[] = [];
  let cumulativeDelay = 0;

  return {
    subscribe(listener: EventListener) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      fixture.events.forEach(({ delay_ms, event }) => {
        cumulativeDelay += delay_ms;

        const timer = window.setTimeout(() => {
          listeners.forEach((activeListener) => activeListener(event));
        }, cumulativeDelay);

        timers.push(timer);
      });
    },
    stop() {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.length = 0;
      cumulativeDelay = 0;
    },
  };
}
