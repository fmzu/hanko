import { expect, test } from "bun:test"
import { toFinishedResult } from "#/check/to-finished-result"
import { sampleCheckResult } from "#/test/sample-check-result"

const running = { ...sampleCheckResult(), status: "running" as const, finishedAt: null, runs: [] }
const config = {
  setup: [["x"]],
  checks: [{ name: "t", kind: "test" as const, command: ["y"], timeoutSeconds: 10 }],
}
const passedRun = {
  name: "t",
  kind: "test" as const,
  exitCode: 0,
  passed: true,
  timedOut: false,
  durationMs: 1,
  logFile: "a.log",
}

test("全部流れて全部通れば合格", () => {
  expect(
    toFinishedResult(running, [{ ...passedRun, kind: "setup" }, passedRun], config),
  ).toMatchObject({ status: "passed" })
})

test("1つでも落ちた・流れなかった確認がある・worktree を作れなかったなら不合格", () => {
  expect(
    toFinishedResult(
      running,
      [
        { ...passedRun, kind: "setup" },
        { ...passedRun, passed: false },
      ],
      config,
    ).status,
  ).toBe("failed")
  expect(toFinishedResult(running, [{ ...passedRun, kind: "setup" }], config).status).toBe("failed")
  expect(toFinishedResult(running, new Error("作れない"), config)).toMatchObject({
    status: "error",
    message: "確認を流せなかった: 作れない",
  })
})
