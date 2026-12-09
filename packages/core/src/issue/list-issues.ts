import { getIssue } from "#/issue/get-issue"
import { listIssueIds } from "#/issue/list-issue-ids"
import type { Issue, IssueFailure, IssueListing } from "#/issue/types"

/**
 * 手元にある Issue を全部読み、作った日時の新しい順に返す。
 * 読めない Issue は理由と一緒に分けて返す（1件が壊れていても一覧を出すため）。
 */
export async function listIssues(cwd: string): Promise<IssueListing | Error> {
  const issueIds = await listIssueIds(cwd)

  if (issueIds instanceof Error) {
    return issueIds
  }

  const issues: Array<Issue> = []
  const failures: Array<IssueFailure> = []

  for (const issueId of issueIds) {
    const issue = (await getIssue({ cwd, issueId })) ?? new Error("Issue が見つからない")

    if (issue instanceof Error) {
      failures.push({ issueId, error: issue })
      continue
    }

    issues.push(issue)
  }

  return {
    issues: issues.toSorted((left, right) => right.createdAt.localeCompare(left.createdAt)),
    failures,
  }
}
