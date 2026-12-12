#!/usr/bin/env node
// 2026 고등학교 생기부 점검 MCP 서버 — 로컬 stdio 진입점
import readline from "node:readline";
import { handleMcpPayload } from "../src/mcp-server.mjs";

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

let queue = Promise.resolve();

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  queue = queue.then(async () => {
    let payload;
    try {
      payload = JSON.parse(trimmed);
    } catch {
      process.stdout.write(JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: invalid JSON" },
      }) + "\n");
      return;
    }
    const response = await handleMcpPayload(payload);
    if (response !== null) {
      process.stdout.write(JSON.stringify(response) + "\n");
    }
  }).catch((err) => {
    process.stderr.write(`[saenggibu-inspect-mcp] internal error: ${err?.stack || err}\n`);
  });
});

rl.on("close", () => {
  queue.finally(() => process.exit(0));
});
