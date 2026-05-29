const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const OLLAMA_URL = "http://127.0.0.1:11434/api/chat";
const MODEL = "qwen2.5-coder:1.5b";

/* ---------------- SAFE PATH ---------------- */
const BASE_DIR = process.cwd();

function safePath(p) {
  const full = path.resolve(BASE_DIR, p.replace(/^\/+/, ""));
  if (!full.startsWith(BASE_DIR)) {
    throw new Error("BLOCKED_PATH_ESCAPE");
  }
  return full;
}

/* ---------------- LLM ---------------- */
async function ask(prompt) {
  const res = await axios.post(OLLAMA_URL, {
    model: MODEL,
    format: "json",
    messages: [
      {
        role: "system",
        content: `
You are a STRICT coding agent.

You MUST output ONLY valid JSON.

Allowed actions ONLY:
- write_file
- read_file
- run_cmd
- answer

CRITICAL RULES:
- NEVER invent new actions
- NEVER output explanations
- write_file MUST include FULL file content
- max 3 steps

OUTPUT FORMAT:
{
  "steps": [
    {
      "action": "write_file",
      "path": "server.js",
      "content": "..."
    }
  ]
}
        `
      },
      { role: "user", content: prompt }
    ]
  });

  return res.data.message?.content || "{}";
}

/* ---------------- PARSE ---------------- */
function safeParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return { steps: [{ action: "answer", text: str }] };
  }
}

/* ---------------- EXECUTOR ---------------- */
function runStep(step) {
  console.log("\nACTION:", step.action);

  switch (step.action) {
    case "write_file": {
      if (!step.path || !step.content) {
        return console.log("INVALID WRITE");
      }

      const filePath = safePath(step.path);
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

      const out = execSync(step.command, { encoding: "utf8" });
      console.log(out);
      break;
    }

    case "answer":
      console.log(step.text || "NO_OUTPUT");
      break;

    default:
      console.log("BLOCKED UNKNOWN ACTION");
  }
}

/* ---------------- RUNNER ---------------- */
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

/* ---------------- ENTRY ---------------- */
const input = process.argv.slice(2).join(" ");

if (!input) {
  console.log('Usage: node agent-v3.js "task"');
  process.exit(0);
}

run(input);
