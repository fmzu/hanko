import { expect, test } from "bun:test"
import { toMergeResult } from "@/to-merge-result"

const merged = { prId: "a", status: "merged", mergeSha: "1", reason: null, warning: null } as const
const stopped = { ...merged, status: "stopped", mergeSha: null, reason: "衝突" } as const

test("止めたものが無ければ 0、あれば 1。--json でなければ何も足さない", () => {
  expect(toMergeResult({ json: false }, { outcomes: [merged], warnings: [] })).toEqual({
    exitCode: 0,
    stdout: "",
    stderr: "",
  })
  expect(
    toMergeResult({ json: false }, { outcomes: [merged, stopped], warnings: [] }).exitCode,
  ).toBe(1)
})

test("--json なら結果を JSON で出す", () => {
  const result = toMergeResult({ json: true }, { outcomes: [stopped], warnings: ["注意"] })

  expect(JSON.parse(result.stdout)).toMatchObject({
    ok: false,
    outcomes: [{ reason: "衝突" }],
    warnings: ["注意"],
  })
})
