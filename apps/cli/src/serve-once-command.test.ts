import { expect, test } from "bun:test"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { serveOnceCommand } from "@/serve-once-command"
import { makeInput } from "@/test/make-input"

test("1回見回り、受け取れなかったことを注意として出す", async () => {
  const cwd = await makeTempRepo()
  const result = await serveOnceCommand(makeInput({ cwd, positionals: [], options: {} }))

  expect(result.exitCode).toBe(0)
  expect(result.stdout).toContain("注意: ブランチを受け取れない")
})
