#!/usr/bin/env bun
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { parseArgs } from "node:util";

const help = `Send one message to Claude Fable using your Claude Code login.

Usage: bun fable.ts [options] < message.txt

  --resume UUID           Continue a saved conversation
  --model MODEL_ID        Default: claude-fable-5-1
  --timeout-seconds N     Default: 300
  --max-budget-usd N      Optional Claude Code estimated spend limit
  --help                 Show this help

Messages come from stdin. Successful output is Claude Code's JSON result,
plus requested_model. Save session_id for follow-ups. Errors exit nonzero.
`;

let sessionId: string | undefined;
try {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      resume: { type: "string" },
      model: { type: "string", default: "claude-fable-5-1" },
      "timeout-seconds": { type: "string", default: "300" },
      "max-budget-usd": { type: "string" },
      help: { type: "boolean" },
    },
    strict: true,
    allowPositionals: false,
  });
  if (values.help) {
    console.log(help);
    process.exit(0);
  }
  if (values.resume !== undefined && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(values.resume)) {
    throw new Error("--resume must be a session UUID from an earlier response.");
  }
  if (!values.model?.trim() || values.model.startsWith("-")) {
    throw new Error("--model must be a model ID.");
  }
  const timeout = Number(values["timeout-seconds"]) * 1000;
  if (!Number.isSafeInteger(timeout) || timeout <= 0 || timeout > 2_147_483_647) {
    throw new Error("--timeout-seconds must be positive and at most 2147483.647.");
  }
  const budget = values["max-budget-usd"];
  if (budget !== undefined && (!Number.isFinite(Number(budget)) || Number(budget) <= 0)) {
    throw new Error("--max-budget-usd must be a positive number.");
  }
  if (process.stdin.isTTY) throw new Error("Provide the message on stdin, using a file or quoted heredoc.");
  const prompt = await Bun.stdin.text();
  if (!prompt.trim()) throw new Error("The message on stdin is empty.");
  if (Buffer.byteLength(prompt) > 10_000_000) throw new Error("Keep the message below 10 MB.");

  sessionId = values.resume ?? randomUUID();
  const args = [
    "--print", "--output-format", "json",
    "--model", values.model,
    "--safe-mode", "--tools", "", "--strict-mcp-config",
    "--mcp-config", '{"mcpServers":{}}',
    "--permission-mode", "dontAsk", "--no-chrome",
    "--system-prompt", "You are Claude Fable, in a conversation with Codex on the user's behalf. Answer the question using the supplied context. State assumptions and uncertainties, challenge weak reasoning, and ask for missing context when needed. You have no tools; do not claim to inspect files, run commands, or perform actions. Your replies are advice for Codex to evaluate.",
    values.resume ? "--resume" : "--session-id", sessionId,
  ];
  if (budget !== undefined) args.push("--max-budget-usd", budget);

  const child = spawnSync("claude", args, {
    input: prompt,
    encoding: "utf8",
    shell: false,
    timeout,
    killSignal: "SIGKILL",
    maxBuffer: 32 * 1024 * 1024,
  });
  if (child.stderr) process.stderr.write(child.stderr);
  if (child.error) {
    throw new Error(`${child.error.message}. If Claude started, delivery may be incomplete; do not automatically resend.`);
  }
  if (child.signal) throw new Error(`Claude stopped with ${child.signal}; delivery is uncertain. Do not automatically resend.`);

  let response;
  try {
    response = JSON.parse(child.stdout);
  } catch {
    throw new Error(`Claude exited with status ${child.status} without a JSON result: ${child.stdout.slice(0, 2000) || "(no output)"}. Delivery is uncertain if the request started.`);
  }
  if (!response || response.type !== "result") throw new Error("Claude returned an unexpected response; delivery is uncertain.");
  if (response.session_id !== sessionId) throw new Error("Claude returned a different session ID; stop before sending a follow-up.");
  console.log(JSON.stringify({ ...response, requested_model: values.model }, null, 2));
  process.exit(child.status === 0 && response.is_error === false && response.subtype === "success" ? 0 : 1);
} catch (error) {
  console.error(JSON.stringify({
    is_error: true,
    error: error instanceof Error ? error.message : String(error),
    ...(sessionId ? { session_id: sessionId } : {}),
  }, null, 2));
  process.exit(1);
}
