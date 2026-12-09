import { expect, test } from "bun:test"
import { tmpdir } from "node:os"
import { runStep } from "@/compile/run-step"

test("終了コード 0 なら null、それ以外は Error", async () => {
  const cwd = tmpdir()

  expect(await runStep({ cwd, command: [process.execPath, "-e", "process.exit(0)"] })).toBeNull()
  expect(
    await runStep({ cwd, command: [process.execPath, "-e", "process.exit(3)"] }),
  ).toBeInstanceOf(Error)
})
