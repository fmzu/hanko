import { expect, test } from "bun:test"
import { makeApiContext } from "@hanko/api/test/make-api-context"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { serveLoop } from "@/serve-loop"
import { makeInput } from "@/test/make-input"

test("止めるまで登録したリポジトリの見回りを続け、失敗しても止めずにログを出す", async () => {
  const cwd = await makeTempRepo()
  const lines: Array<string> = []
  const input = {
    ...makeInput({ cwd, positionals: [], options: {} }),
    writeLog: (line: string) => lines.push(line),
  }
  const controller = new AbortController()
  const context = await makeApiContext([cwd])
  const running = serveLoop({ input, context, intervalMs: 10, signal: controller.signal })

  await Bun.sleep(1500)
  controller.abort()

  expect(await running).toEqual({ exitCode: 0, stdout: "", stderr: "" })
  expect(lines.length).toBeGreaterThanOrEqual(2)
  expect(lines[0]).toContain("注意:")
})
