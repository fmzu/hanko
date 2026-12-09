import { expect, test } from "bun:test"
import { toRunningResult } from "#/check/to-running-result"

test("running で、まだ何も流していない結果を作る", () => {
  const result = toRunningResult({
    prId: "a".repeat(32),
    headSha: "1".repeat(40),
    targetSha: "2".repeat(40),
    configTree: null,
    marks: null,
  })

  expect(result).toMatchObject({
    status: "running",
    prId: "a".repeat(32),
    finishedAt: null,
    runs: [],
    marks: null,
    message: null,
  })
  expect(Number.isNaN(Date.parse(result.startedAt))).toBe(false)
})
