import { afterEach, expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { startServing } from "@/start-serving"
import { makeInput } from "@/test/make-input"
import { findFreePort } from "@/test/find-free-port"

const saved = process.env.XDG_CONFIG_HOME

afterEach(() => {
  process.env.XDG_CONFIG_HOME = saved
})

test("設定フォルダの登録を使って待ち受けを始め、git のリポジトリでなければ失敗を返す", async () => {
  process.env.XDG_CONFIG_HOME = await mkdtemp(join(tmpdir(), "hanko-config-"))
  const cwd = await mkdtemp(join(tmpdir(), "hanko-plain-"))

  const port = await findFreePort()
  const result = await startServing({
    input: makeInput({ cwd, positionals: [], options: {} }),
    intervalMs: 10,
    port,
  })

  expect(result.exitCode).toBe(1)
  expect(await fetch(`http://127.0.0.1:${port}/api/repos`).catch(() => null)).toBeNull()
})
