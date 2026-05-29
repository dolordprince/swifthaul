const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const OLLAMA_URL = "http://127.0.0.1:11434/api/chat";
const MODEL = "qwen2.5-coder:1.5b";
const BASE_DIR = __dirname;

function safePath(p = "") {
  const clean = p.replace(/^\/+/, "");
  const full = path.resolve(BASE_DIR, clean);

  if (!full.startsWith(BASE_DIR)) {
    throw new Error("BLOCKED_PATH_ESCAPE");
  }

  return full;
}

async function ask(prompt) {
  const res = await axios.post(OLLAMA_URL, {
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `
Return ONLY JSON:
{
  "steps": [
    {
      "action": "write_file | read_file | run_cmd | answer",
      "path": "string",
      "content": "string",
      "command": "string",
      "text": "string"
    }
  ]
}
Max 3 steps. No markdown. No explanation.
`
      },
      { role: "user", content: prompt }
    ],
    stream: false
  });

  return res.data.message?.content || "";
}

function safeParse(str) {
  try { return JSON.parse(str); }
  catch {
    return { steps: [{ action: "answer", text: str }] };
  }
}

function runStep(step) {
  console.log("\nACTION:", step.action);

  switch (step.action) {

    case "write_file": {
      if (!step.path || !step.content) return console.log("INVALID WRITE");

      const filePath = safePath(step.path);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });

      fs.writeFileSync(filePath, step.content, "utf8");
      console.log("FILE_WRITTEN:", filePath);
      break;
    }

    case "read_file": {
      if (!step.path) return console.log("INVALID READ");
      const filePath = safePath(step.path);
      console.log(fs.readFileSync(filePath, "utf8"));
      break;
    }

    case "run_cmd": {
      if (!step.command) return console.log("INVALID CMD");
      console.log("RUNNING:", step.command);
      const out = execSync(step.command, { encoding: "utf8" });
      console.log(out);
      break;
    }

    default:
      console.log(step.text || "NO_OUTPUT");
  }
}

async function run(input) {
  const raw = await ask(input);
  const plan = safeParse(raw);

  if (!plan.steps || !Array.isArray(plan.steps)) {
    console.log("INVALID PLAN");
    return;
  }

  for (const step of plan.steps.slice(0, 3)) {
    runStep(step);
  }
}

const input = process.argv.slice(2).join(" ");
if (!input) {
  console.log('Usage: node index.js "task"');
  process.exit(0);
}

run(input);
