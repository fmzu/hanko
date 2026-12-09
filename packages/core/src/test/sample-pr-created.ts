import type { Payload } from "#/event/types"

/** テスト用の PR の作成の中身。head は SHA-1 の形のダミー */
export function samplePrCreated(): Extract<Payload, { kind: "pr.created" }> {
  return {
    kind: "pr.created",
    title: "直す",
    body: "",
    sourceBranch: "feature",
    targetBranch: "main",
    issueId: null,
    headSha: "1".repeat(40),
  }
}
