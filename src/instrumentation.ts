export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.INTERNAL_CRON === "1") {
    const { startScheduler } = await import("./lib/server/scheduler");
    startScheduler();
  }
}
