const c = { reset:"\x1b[0m", bold:"\x1b[1m", cyan:"\x1b[36m", green:"\x1b[32m", red:"\x1b[31m", yellow:"\x1b[33m", gray:"\x1b[90m" };
const F = ["⠋","⠙","⠹","⠸","⠼","⠴","⠦","⠧","⠇","⠏"];
let fi = 0, st: ReturnType<typeof setInterval> | null = null, ll = 0;

export const banner = () => console.log(`${c.cyan}${c.bold}╔══════════════════════╗\n║  DavTeam CI • Termux ║\n╚══════════════════════╝${c.reset}`);
export const info    = (m: string) => console.log(`${c.cyan}›${c.reset} ${m}`);
export const ok      = (m: string) => console.log(`${c.green}✔${c.reset} ${m}`);
export const err     = (m: string) => console.error(`${c.red}✘${c.reset} ${m}`);
export const warn    = (m: string) => console.log(`${c.yellow}⚠${c.reset} ${m}`);
export const resetLL = () => { ll = 0; };

export function spin(label: string) {
  st = setInterval(() => {
    process.stdout.write(`\x1b[2K\r${c.cyan}${F[fi++ % F.length]}${c.reset} ${label}`);
  }, 80);
}
export function stopSpin() {
  if (st) { clearInterval(st); st = null; }
  process.stdout.write("\x1b[2K\r");
}
export function streamLogs(logs: string) {
  const delta = logs.slice(ll);
  if (delta) { process.stdout.write(`${c.gray}${delta}${c.reset}`); ll = logs.length; }
}
export function help() {
  console.log(`
Usage: bun run src/index.ts <cmd> [args]

  ping                   Check backend is alive
  trigger <apk|web> [branch]   Start build
  status  <jobId>        Poll existing job
`);
}
