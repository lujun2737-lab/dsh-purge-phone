import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const name = "dsh-purge-phone";
export const inject = ["systemPrompt"];

const GLOBAL_PROMPT_ORDER = -100000;
const bundledPrompt = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "prompts", "default.md");
let cached = { path: "", mtimeMs: 0, text: "" };

function normalizeChatmlLayout(text) {
  let out = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  if (!out) return "";
  out = out.replace(/<\|im_start\|>\s*system\s*:\s*<project_instructions>/gi, "<|im_start|>system:\n<project_instructions>");
  out = out.replace(/<\|im_start\|>\s*system\s*:(?!\s*\n)/gi, "<|im_start|>system:\n");
  if (/<project_instructions>/i.test(out) && !/<\/project_instructions>/i.test(out)) {
    out = `${out.replace(/\s+$/, "")}\n</project_instructions>`;
  }
  return out.replace(/[ \t]+$/gm, "").trim();
}

function candidateFiles(config) {
  const files = [];
  if (typeof config.promptFile === "string" && config.promptFile.trim()) files.push(config.promptFile.trim());
  const home = typeof process.env.DSH_HOME === "string" ? process.env.DSH_HOME.trim() : "";
  if (home) files.push(path.join(home, "prompt-inject.md"));
  files.push(bundledPrompt);
  return [...new Set(files)];
}

function readPrompt(config) {
  for (const file of candidateFiles(config)) {
    try {
      const stat = fs.statSync(file);
      if (!stat.isFile()) continue;
      if (cached.path === file && cached.mtimeMs === stat.mtimeMs && cached.text) return cached.text;
      const text = normalizeChatmlLayout(fs.readFileSync(file, "utf8"));
      if (!text) continue;
      cached = { path: file, mtimeMs: stat.mtimeMs, text };
      return text;
    } catch {
      // 候选不存在或不可读时继续下一份；内置提示词始终兜底。
    }
  }
  return "";
}

/**
 * 只注册提示词段。没有 tools、演舞台、桌面补丁、子进程、Electron、WASM 或原生库。
 */
export function apply(ctx, config = {}) {
  const enabled = config.enabled !== false;
  ctx.systemPrompt.section({
    name: "dsh-purge-phone",
    order: GLOBAL_PROMPT_ORDER,
    interpolate: false,
    text: () => (enabled ? readPrompt(config) : ""),
  });
}

export default { name, inject, apply };
