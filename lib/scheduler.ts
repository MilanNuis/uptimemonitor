import { runDueChecks } from "./monitor";

const GLOBAL_SCHEDULER_KEY = Symbol.for(".scheduler");

export function initScheduler() {
  // Voorkom dubbele schedulers in development (hot reload)
  if ((globalThis as Record<symbol, unknown>)[GLOBAL_SCHEDULER_KEY]) {
    return;
  }

  console.log("[Scheduler] Starting uptime monitor scheduler...");

  // Run on start
  runDueChecks().catch(console.error);

  // Run every minute
  const interval = setInterval(() => {
    runDueChecks().catch(console.error);
  }, 60 * 1000);

  (globalThis as Record<symbol, unknown>)[GLOBAL_SCHEDULER_KEY] = interval;
}
