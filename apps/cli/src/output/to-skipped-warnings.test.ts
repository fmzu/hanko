import { expect, test } from "bun:test"
import { toSkippedWarnings } from "@/output/to-skipped-warnings"

test("読み飛ばしたコミットのあるものだけ注意にする", () => {
  expect(
    toSkippedWarnings("Issue", [
      { id: "a", skippedCommits: [] },
      { id: "b", skippedCommits: ["c1", "c2"] },
    ]),
  ).toEqual(["Issue b で、形の違う記録を読み飛ばした: c1, c2"])
})
