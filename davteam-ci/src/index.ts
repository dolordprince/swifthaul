import { ping, trigger, status } from "./api";
import { config } from "./config";
import { banner, info, ok, err, warn, spin, stopSpin, streamLogs, resetLL, help } from "./ui";

const [,, cmd, a1, a2] = process.argv;
banner();

async function doPing() {
  spin("Pinging backend...");
  const up = await ping();
  stopSpin();
  up ? ok(`Backend reachable`) : err(`Backend unreachable — start Cloud Shell`);
  process.exit(up ? 0 : 1);
}

async function doStatus(id: string) {
  if (!id) { err("Missing jobId"); process.exit(1); }
  info(`Polling job ${id}`);
  resetLL();
  const deadline = Date.now() + config.timeoutMs;
  while (Date.now() < deadline) {
    const s = await status(id);
    streamLogs(s.logs);
    if (s.status === "success") { console.log(); ok("Done."); process.exit(0); }
    if (s.status === "failed" || s.status === "error") { console.log(); err(`Build ${s.status}`); process.exit(1); }
    await Bun.sleep(config.pollMs);
  }
  warn("Timeout."); process.exit(1);
}

async function doTrigger(type: string, branch: string) {
  if (type !== "apk" && type !== "web") { err(`Invalid type: ${type}`); process.exit(1); }
  spin("Checking backend...");
  const up = await ping();
  stopSpin();
  if (!up) { err("Backend down."); process.exit(1); }
  info(`Triggering [${type}] on [${branch}]`);
  spin("Queuing...");
  const { jobId } = await trigger(type as "apk"|"web", branch);
  stopSpin();
  ok(`Job: ${jobId}`);
  console.log("\n── Build output ──");
  resetLL();
  const deadline = Date.now() + config.timeoutMs;
  while (Date.now() < deadline) {
    const s = await status(jobId);
    streamLogs(s.logs);
    if (s.status === "success") { console.log(); ok("Pipeline complete."); process.exit(0); }
    if (s.status === "failed" || s.status === "error") { console.log(); err("Pipeline failed."); process.exit(1); }
    await Bun.sleep(config.pollMs);
  }
  warn(`Timeout — resume with: bun run src/index.ts status ${jobId}`);
  process.exit(1);
}

switch (cmd) {
  case "ping":    await doPing(); break;
  case "status":  await doStatus(a1); break;
  case "trigger": await doTrigger(a1, a2 ?? "main"); break;
  default:        help();
}
