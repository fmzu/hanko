import { getCurrentBranch } from "@hanko/core/git/get-current-branch"
import { resolveLinkedIssue } from "@/resolve-linked-issue"
import { resolveTargetBranch } from "@/resolve-target-branch"
import type { CliInput } from "@/types"

/**
 * PR の元・入れ先のブランチと、紐づく Issue を決める。
 * 元は `--source`、無ければ今いるブランチ。入れ先は `--target`、無ければ置き場の既定のブランチ。
 */
export async function resolvePrLinks(
  input: CliInput,
  remote: string,
): Promise<{ sourceBranch: string; targetBranch: string; issueId: string | null } | Error> {
  const sourceBranch = input.options.source ?? (await getCurrentBranch(input.cwd))
  const targetBranch = await resolveTargetBranch(input, remote)
  const issueId = await resolveLinkedIssue(input)

  if (sourceBranch === null || sourceBranch instanceof Error) {
    return new Error("今いるブランチが分からない。--source で元のブランチを指定してください")
  }

  if (targetBranch instanceof Error) {
    return targetBranch
  }

  return issueId instanceof Error ? issueId : { sourceBranch, targetBranch, issueId }
}
