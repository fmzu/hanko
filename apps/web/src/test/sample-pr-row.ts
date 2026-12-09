import type { PrRow } from "@hanko/api/types"

/** 画面のテスト用の、承認できる開いた PR の行。id と題名だけ変える */
export function samplePrRow(id: string, title: string): PrRow {
  return {
    id,
    title,
    state: "open",
    sourceBranch: id,
    targetBranch: "main",
    issueId: null,
    issueTitle: null,
    updatedAt: "2026-12-01T00:00:00.000Z",
    headSha: "a".repeat(40),
    check: null,
    problems: [],
    approvable: true,
  }
}
