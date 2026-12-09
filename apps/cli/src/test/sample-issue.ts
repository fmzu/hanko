import type { Issue } from "@hanko/core/issue/types"

/** テスト用の Issue。題などは引数で上書きする */
export function sampleIssue(overrides: Partial<Issue>): Issue {
  const author = { name: "A", email: "a@example.com" }

  return {
    id: "a".repeat(32),
    title: "題",
    body: "",
    isClosed: false,
    author,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    comments: [],
    skippedCommits: [],
    ...overrides,
  }
}
