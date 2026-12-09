import { expect, test } from "bun:test"
import { isTestPath } from "#/check/is-test-path"

test("テストのファイルらしいパス", () => {
  for (const path of [
    "src/a.test.ts",
    "b.spec.tsx",
    "test/x.ts",
    "pkg/tests/y.py",
    "src/__tests__/z.js",
    "e2e/flow.ts",
  ]) {
    expect(isTestPath(path)).toBe(true)
  }
})

test("ふつうのファイル", () => {
  for (const path of ["src/a.ts", "testing.md", "src/latest/a.ts", "contest.ts"]) {
    expect(isTestPath(path)).toBe(false)
  }
})
