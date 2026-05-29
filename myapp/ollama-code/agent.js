const axios   = require("axios");
const fs      = require("fs");
const path    = require("path");
const { execSync } = require("child_process");

const OLLAMA_URL = "http://127.0.0.1:11434/api/chat";
const MODEL      = "qwen2.5-coder:1.5b";
const BASE_DIR   = process.cwd();

function safePath(p) {
  const full = path.resolve(BASE_DIR, p.replace(/^[\/\\]+/, ""));
  if (!full.startsWith(BASE_DIR)) throw new Error("PATH_ESCAPE_BLOCKED: " + p);
  return full;
}

function extractJSON(raw) {
  if (!raw || typeof raw !== "string") return null;
  let s = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  try { return JSON.parse(s); } catch (_) {}
  for (const [open, close] of [["{", "}"], ["[", "]"]]) {
    const start = s.indexOf(open);
    if (start === -1) continue;
    let depth = 0, inStr = false, escape = false;
    for (let i = start; i < s.length; i++) {
      const c = s[i];
      if (escape)      { escape = false; continue; }
      if (c === "\\")  { escape = true;  continue; }
      if (c === '"')   { inStr = !inStr; continue; }
      if (inStr)       continue;
      if (c === open)  depth++;
      if (c === close) depth--;
      if (depth === 0) {
        try { return JSON.parse(s.slice(start, i + 1)); } catch (_) { break; }
      }
    }
  }
  return null;
}

const VALID = new Set(["write_file","read_file","run_cmd","answer"]);

function normalize(obj) {
  if (!obj || typeof obj !== "object") return null;
  if (Array.isArray(obj.steps)) {
    for (const s of obj.steps) if (s && VALID.has(s.action)) return s;
    const wf = obj.steps.find(s => s && s.path && s.content);
    if (wf) return { action: "write_file", path: wf.path, content: wf.content };
    return null;
  }
  if (Array.isArray(obj)) return normalize({ steps: obj });
  if (VALID.has(obj.action)) return obj;
  if (obj.path && obj.content) return { action: "write_file", path: obj.path, content: obj.content };
  return null;
}

// Ask model for raw code only (no JSON wrapper)
async function askCode(userPrompt) {
  const res = await axios.post(OLLAMA_URL, {
    model: MODEL,
    stream: false,
    messages: [
      {
        role: "system",
        content: `You are a coding assistant.
Output ONLY the raw code file content.
No explanation. No markdown. No backticks.
Just the code itself, complete and working.`
      },
      { role: "user", content: userPrompt }
    ]
  });
  return res.data?.message?.content || "";
}

// Fix broken code by asking model to repair it
async function repairCode(broken, task) {
  const res = await axios.post(OLLAMA_URL, {
    model: MODEL,
    stream: false,
    messages: [
      {
        role: "system",
        content: `Fix this code. Output ONLY the corrected code.
No explanation. No markdown. No backticks. Complete file only.`
      },
      {
        role: "user",
        content: `Task: ${task}\n\nBroken code:\n${broken}`
      }
    ]
  });
  return res.data?.message?.content || "";
}

function stripCodeFences(s) {
  return s
    .replace(/^```[\w]*\n?/gm, "")
    .replace(/^```\s*$/gm, "")
    .trim();
}

async function ask(userPrompt) {
  const res = await axios.post(OLLAMA_URL, {
    model: MODEL, format: "json", stream: false,
    messages: [
      {
        role: "system",
        content: `You are a coding agent. Output ONLY a JSON object.

write_file  -> {"action":"write_file","path":"server.js","content":"FULL CODE HERE"}
run_cmd     -> {"action":"run_cmd","command":"npm install express"}
read_file   -> {"action":"read_file","path":"server.js"}
answer      -> {"action":"answer","text":"..."}

No markdown. No backticks. No explanation. Just JSON.`
      },
      { role: "user", content: userPrompt }
    ]
  });
  return res.data?.message?.content || "{}";
}

async function execute(action) {
  console.log("\n ACTION:", action.action);

  switch (action.action) {

    case "write_file": {
      if (!action.path) return console.log("missing path");

      let code = action.content || "";

      // If content looks empty or broken, ask for code directly
      if (!code || code.length < 20 || code.includes("'Hello World\n")) {
        console.log("Content missing or broken — asking model for code...");
        code = await askCode(
          `Write complete working code for: ${action.path}\nTask: ${process.argv.slice(2).join(" ")}`
        );
      }

      // Strip markdown fences the model may have added
      code = stripCodeFences(code);

      // Basic syntax check for JS files
      if (action.path.endsWith(".js")) {
        try {
          new Function(code);
        } catch (e) {
          console.log("Syntax error detected — repairing...");
          code = stripCodeFences(await repairCode(code, action.path));
        }
      }

      const fp = safePath(action.path);
      fs.mkdirSync(path.dirname(fp), { recursive: true });
      fs.writeFileSync(fp, code, "utf8");
      console.log("WRITTEN:", fp);
      console.log("\n--- Preview (first 20 lines) ---");
      console.log(code.split("\n").slice(0, 20).join("\n"));
      console.log("---");
      break;
    }

    case "read_file": {
      if (!action.path) return console.log("missing path");
      console.log(fs.readFileSync(safePath(action.path), "utf8"));
      break;
    }

    case "run_cmd": {
      if (!action.command) return console.log("missing command");
      console.log("$", action.command);
      try {
        const out = execSync(action.command, { encoding: "utf8", cwd: BASE_DIR });
        if (out.trim()) console.log(out.trim());
      } catch (e) { console.log("ERROR:", e.message); }
      break;
    }

    case "answer":
      console.log(action.text || "(empty)");
      break;

    default:
      console.log("unknown action blocked");
  }
}

async function main() {
  const input = process.argv.slice(2).join(" ").trim();
  if (!input) { console.log('Usage: node agent.js "task"'); process.exit(0); }
  console.log("Thinking...");
  let raw;
  try { raw = await ask(input); }
  catch (e) { console.error("Ollama error:", e.message); process.exit(1); }
  const parsed = extractJSON(raw);
  if (!parsed) { console.log("No valid JSON. Raw:\n", raw); process.exit(1); }
  const action = normalize(parsed);
  if (!action) { console.log("No valid action. Got:\n", JSON.stringify(parsed, null, 2)); process.exit(1); }
  await execute(action);
}

main();
