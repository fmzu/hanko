import { expect, test } from "bun:test"
import { toDetailProblems } from "@/pr/to-detail-problems"

test("衝突と確かめられない理由だけ残し、札で分かるものは除く", () => {
  const problems = [
    { kind: "waiting" as const, message: "確認がまだ流れていない" },
    { kind: "conflict" as const, message: "入れ先と衝突する: x.txt" },
    { kind: "failed" as const, message: "確認に通っていない" },
    { kind: "unknown" as const, message: "head を読めない" },
  ]

  expect(toDetailProblems(problems).map((problem) => problem.kind)).toEqual(["conflict", "unknown"])
})
