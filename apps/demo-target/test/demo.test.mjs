import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

test("checkout API returns 500 until the demo bug is fixed", async () => {
  const child = spawn(process.execPath, ["server.mjs"], {
    cwd: new URL("..", import.meta.url),
    env: { ...process.env, PORT: "4179", HOST: "127.0.0.1" },
    stdio: "ignore",
  });
  try {
    await delay(300);
    const failed = await fetch("http://127.0.0.1:4179/api/checkout", { method: "POST" });
    assert.equal(failed.status, 500);
  } finally {
    child.kill();
  }
});
