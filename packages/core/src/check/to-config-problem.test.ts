import { expect, test } from "bun:test"
import { toConfigProblem } from "#/check/to-config-problem"
import { sampleCheckResult } from "#/test/sample-check-result"

test("設定が無い・形が違うことを、終わった結果にする", () => {
  const base = { ...sampleCheckResult(), status: "running" as const, finishedAt: null, runs: [] }

  expect(toConfigProblem(base, null)).toMatchObject({
    status: "no_config",
    finishedAt: base.startedAt,
  })
  expect(toConfigProblem(base, new Error("形が違う"))).toMatchObject({
    status: "invalid_config",
    message: "形が違う",
  })
})
