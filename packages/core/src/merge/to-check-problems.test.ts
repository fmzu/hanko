import { expect, test } from "bun:test"
import { toCheckProblems } from "#/merge/to-check-problems"
import { sampleCheckResult } from "#/test/sample-check-result"

test("合格で設定が変わっていなければ、理由は無い", () => {
  expect(toCheckProblems(sampleCheckResult(), false)).toEqual([])
})

test("まだ・不合格・設定なし・古いときは理由を返す", () => {
  expect(toCheckProblems(null, false)[0]).toMatchObject({
    kind: "waiting",
    message: expect.stringContaining("まだ流れていない"),
  })
  expect(toCheckProblems({ ...sampleCheckResult(), status: "failed" }, false)).toEqual([
    { kind: "failed", message: "確認に通っていない（不合格）" },
  ])
  expect(toCheckProblems({ ...sampleCheckResult(), status: "no_config" }, false)).toEqual([
    { kind: "failed", message: "入れ先に確認の設定（.hanko/checks.json）が無い" },
  ])
  expect(toCheckProblems(sampleCheckResult(), true)[0]?.message).toContain(
    "設定（.hanko/）が変わった",
  )
})
