import { Elysia, t } from "elysia";

const jobs = new Map<string, { status: string; logs: string }>();
const API_KEY = process.env.DAVTEAM_API_KEY ?? "davteam-secret-2024";

const CMDS: Record<string, string> = {
  apk: "cd $HOME/davteam-apk-builder && ./gradlew assembleDebug 2>&1",
  web: "cd $HOME/davteam-backend-bun && git pull origin main && bun install && vercel --prod --yes --token $VERCEL_TOKEN 2>&1",
};

async function runJob(id: string, type: string, branch: string) {
  const job = { status: "running", logs: "" };
  jobs.set(id, job);

  if (branch !== "main" && type === "web") {
    const co = Bun.spawn(["git", "-C", `${process.env.HOME}/davteam-backend-bun`, "checkout", branch]);
    await co.exited;
  }

  const cmd = CMDS[type];
  if (!cmd) { job.status = "error"; job.logs = `Unknown type: ${type}`; return; }

  const proc = Bun.spawn(["bash", "-c", cmd], {
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env },
  });

  const reader = proc.stdout.getReader();
  const td = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    job.logs += td.decode(value);
  }

  const code = await proc.exited;
  job.status = code === 0 ? "success" : "failed";
}

export const ciRouter = new Elysia({ prefix: "/api/ci" })
  .guard({
    headers: t.Object({ "x-api-key": t.String() }),
    beforeHandle({ headers, error }) {
      if (headers["x-api-key"] !== API_KEY) return error(401, "Unauthorized");
    },
  })
  .post(
    "/trigger",
    ({ body }) => {
      const id = crypto.randomUUID();
      runJob(id, body.type, body.branch ?? "main");
      return { jobId: id, status: "queued" };
    },
    {
      body: t.Object({
        type: t.Union([t.Literal("apk"), t.Literal("web")]),
        branch: t.Optional(t.String()),
      }),
    }
  )
  .get("/status/:id", ({ params, error }) => {
    const job = jobs.get(params.id);
    if (!job) return error(404, "Job not found");
    return { status: job.status, logs: job.logs };
  });
