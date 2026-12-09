import { expect, test } from "bun:test"
import { needsCheck } from "#/serve/needs-check"
import { sampleCheckResult } from "#/test/sample-check-result"

const result = sampleCheckResult()

test("結果が無い・running のまま残っている・流す前に止まった（error）なら流す", () => {
  expect(needsCheck(null, result.configTree)).toBe(true)
  expect(needsCheck({ ...result, status: "running" }, result.configTree)).toBe(true)
  expect(needsCheck({ ...result, status: "error" }, result.configTree)).toBe(true)
})

test("入れ先の設定が同じなら、流し終えた結果のまま（入れ先のほかのファイルが動いても流さない）", () => {
  expect(needsCheck(result, result.configTree)).toBe(false)
  expect(needsCheck({ ...result, status: "failed" }, result.configTree)).toBe(false)
  expect(needsCheck({ ...result, status: "no_config", configTree: null }, null)).toBe(false)
})

test("入れ先の設定が変わった・足された・消えたら流し直す", () => {
  expect(needsCheck(result, "9".repeat(40))).toBe(true)
  expect(needsCheck({ ...result, status: "no_config", configTree: null }, "9".repeat(40))).toBe(
    true,
  )
  expect(needsCheck(result, null)).toBe(true)
})
