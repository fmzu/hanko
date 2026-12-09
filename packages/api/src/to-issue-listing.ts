import type { Issue, IssueListing } from "@hanko/core/issue/types"

/** 画面に返す Issue の一覧。読めなかった Issue は「ID: 理由」の文にする */
export function toIssueListing(listed: IssueListing): {
  issues: ReadonlyArray<Issue>
  failures: ReadonlyArray<string>
} {
  return {
    issues: listed.issues,
    failures: listed.failures.map((failure) => `${failure.issueId}: ${failure.error.message}`),
  }
}
