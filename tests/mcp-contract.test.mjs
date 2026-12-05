import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { test } from "node:test";

test("MCP advertises stable tool names and explicit read-only annotations", { timeout: 10000 }, async (t) => {
  const child = spawn(process.execPath, ["dist/cli.js", "mcp"], { stdio: ["pipe", "pipe", "inherit"] });
  const lines = createInterface({ input: child.stdout });
  t.after(() => { lines.close(); child.kill(); });
  const replies = new Map();
  lines.on("line", (line) => {
    const message = JSON.parse(line);
    replies.get(message.id)?.(message);
  });
  const request = (id, method, params = {}) => new Promise((resolve) => {
    replies.set(id, resolve);
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });
  const init = await request(1, "initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "contract-test", version: "1" } });
  assert.equal(init.result.serverInfo.name, "chollometro-mcp");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  const reply = await request(2, "tools/list");
  const tools = reply.result.tools;
  assert.deepEqual(tools.map(x => x.name).sort(), [
    "chollometro_clean_url", "chollometro_get_comments", "chollometro_get_deal",
    "chollometro_hot_deals", "chollometro_search_deals"
  ]);
  for (const tool of tools) {
    assert.deepEqual(tool.annotations, { readOnlyHint: true, destructiveHint: false, openWorldHint: true });
    assert.equal(tool.inputSchema.type, "object");
  }
});
