import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { makeApiContext } from "@hanko/api/test/make-api-context"
import { startServer } from "@/start-server"
import { makeInput } from "@/test/make-input"
import { findFreePort } from "@/test/find-free-port"

test("git のリポジトリでなければ、待ち受けも見回りもせずに失敗", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "hanko-plain-"))
  const context = { ...(await makeApiContext([])), port: await findFreePort() }
  const result = await startServer({
    input: makeInput({ cwd, positionals: [], options: {} }),
    context,
    intervalMs: 10,
  })

  expect(result.exitCode).toBe(1)
  expect(await fetch(`http://127.0.0.1:${context.port}/api/repos`).catch(() => null)).toBeNull()
})
