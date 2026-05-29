const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const OLLAMA_URL = "http://127.0.0.1:11434/api/chat";
const MODEL = "qwen2.5-coder:1.5b";
const BASE_DIR = __dirname;
const MEMORY_FILE = path.join(BASE_DIR, "memory.jsonl");

/* ---------------- MEMORY ---------------- */

function logMemory(entry) {
  fs.appendFileSync(MEMORY_FILE, JSON.stringify({
    time: new Date().toISOString(),
    ...entry
  }) + "\n");
}

/* ---------------- SAFE PATH ---------------- */

function safePath(p = "") {
  const clean = p.replace(/^\/+/, "");
  const full = path.resolve(BASE_DIR, clean);
  if (!full.startsWith(BASE_DIR)) {
    throw new Error("PATH_ESCAPE_BLOCKED");
  }
  return full;
}

/* ---------------- LLM CALL ---------------- */

async function ask(prompt, fix = false) {
  const system = fix
    ? `Fix this into valid JSON ONLY. No explanations.`
    : `You are a STRICT coding agent.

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

RULES:
- Only allowed actions
- Max 3 steps
- No markdown
- No extra keys`;

  const res = await axios.post(OLLAMA_URL, {
    model: MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: prompt }
    ],
    stream: false
  });

  return res.data?.message?.content || "";
}

/* ---------------- PARSER ---------------- */

async function safeParse(raw, prompt) {
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.log("⚠️ Repairing invalid JSON...");

    const fixed = await ask(
      `Fix into valid JSON ONLY:\n${raw}`,
      true
    );

    try {
      return JSON.parse(fixed);
    } catch {
      return {
        steps: [{ action: "answer", text: raw }]
      };
    }
  }
}

/* ---------------- EXECUTOR ---------------- */

function runStep(step) {
  console.log("\nACTION:", step.action);

  switch (step.action) {

    case "write_file": {
      const filePath = safePath(step.path);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, step.content || "", "utf8");
      console.log("FILE_WRITTEN:", filePath);
      return;
    }

    case "read_file": {
      const filePath = safePath(step.path);
      console.log(fs.readFileSync(filePath, "utf8"));
      return;
    }

    case "run_cmd": {
      const out = execSync(step.command, { encoding: "utf8" });
      console.log(out);
      return;
    }

    case "answer":
      console.log(step.text || "NO_OUTPUT");
      return;

    default:
      console.log("BLOCKED UNKNOWN ACTION");
  }
}

/* ---------------- AGENT LOOP ---------------- */

async function run(input) {
  logMemory({ type: "user", input });

  const raw = await ask(input);
  logMemory({ type: "raw", raw });

  const plan = await safeParse(raw, input);
  logMemory({ type: "plan", plan });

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
  console.log('Usage: node agent-v2.js "task"');
  process.exit(0);
}

run(input);
