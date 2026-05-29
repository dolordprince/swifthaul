import { config } from "./config";

const h = () => ({ "Content-Type": "application/json", "x-api-key": config.apiKey });

export async function ping() {
  try {
    const r = await fetch(`${config.base}/health`, { signal: AbortSignal.timeout(5000) });
    return r.ok;
  } catch { return false; }
}

export async function trigger(type: "apk" | "web", branch = "main") {
  const r = await fetch(`${config.base}/api/ci/trigger`, {
    method: "POST", headers: h(),
    body: JSON.stringify({ type, branch }),
  });
  if (!r.ok) throw new Error(`Trigger failed [${r.status}]: ${await r.text()}`);
  return r.json() as Promise<{ jobId: string; status: string }>;
}

export async function status(jobId: string) {
  const r = await fetch(`${config.base}/api/ci/status/${jobId}`, { headers: h() });
  if (!r.ok) throw new Error(`Status failed [${r.status}]`);
  return r.json() as Promise<{ status: string; logs: string }>;
}
