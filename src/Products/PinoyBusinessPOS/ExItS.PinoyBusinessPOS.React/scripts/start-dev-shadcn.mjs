/**
 * ExItS-Shadcn worktree — Vite on :2030 with the same host API proxies as :5178.
 */
process.env.POS_DEV_PORT = "2030";
await import("./start-dev.mjs");
