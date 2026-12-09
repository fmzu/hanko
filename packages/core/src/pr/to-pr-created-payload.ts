import type { Payload } from "#/event/types"
import type { PrRequest } from "#/pr/types"

/** PR を出すときに記録する出来事の中身。head は置き場へ送った元のブランチの先頭 */
export function toPrCreatedPayload(
  request: PrRequest,
  headSha: string,
): Extract<Payload, { kind: "pr.created" }> {
  return {
    kind: "pr.created",
    title: request.title,
    body: request.body,
    sourceBranch: request.sourceBranch,
    targetBranch: request.targetBranch,
    issueId: request.issueId,
    headSha,
  }
}
