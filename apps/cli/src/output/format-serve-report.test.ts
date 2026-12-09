import { expect, test } from "bun:test"
import { formatServeReport } from "@/output/format-serve-report"

const quiet = {
  prId: "a".repeat(32),
  headSha: "1".repeat(40),
  headMoved: false,
  result: null,
  ranCheck: false,
  merged: false,
  error: null,
}

test("何か起きた PR と注意だけを行にする", () => {
  const ran = {
    ...quiet,
    prId: "b".repeat(32),
    headMoved: true,
    ranCheck: true,
    result: {
      status: "passed" as const,
      prId: "b".repeat(32),
      headSha: "1".repeat(40),
      targetSha: "2".repeat(40),
      configTree: null,
      startedAt: "2026-12-01T00:00:00.000Z",
      finishedAt: null,
      runs: [],
      marks: null,
      message: null,
    },
  }
  const failed = {
    ...quiet,
    prId: "c".repeat(32),
    headSha: null,
    error: "元のブランチが置き場に無い:\nx\u001b",
  }

  expect(formatServeReport({ warnings: ["送れない"], prs: [quiet, ran, failed] })).toEqual([
    "注意: 送れない",
    "PR bbbbbbb  head 1111111  head が動いた  確認: passed",
    "PR ccccccc  エラー: 元のブランチが置き場に無い: x\\u001b",
  ])
  expect(
    formatServeReport({ warnings: [], prs: [{ ...quiet, headSha: null, merged: true }] }),
  ).toEqual(["PR aaaaaaa  外でマージされていた（マージ済みにした）"])
})
