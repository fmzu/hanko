import type { Pr } from "#/pr/types"

/** テスト用の PR。題などは引数で上書きする */
export function samplePr(overrides: Partial<Pr>): Pr {
  const author = { name: "A", email: "a@example.com" }

  return {
    id: "b".repeat(32),
    title: "題",
    body: "",
    sourceBranch: "feature",
    targetBranch: "main",
    issueId: null,
    author,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    createdHeadSha: "1".repeat(40),
    headSha: "1".repeat(40),
    state: "open",
    mergedSha: null,
    comments: [],
    reviews: [],
    skippedCommits: [],
    ...overrides,
  }
}
