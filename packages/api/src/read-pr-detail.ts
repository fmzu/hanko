import { getChangedFiles } from "@hanko/core/check/get-changed-files"
import type { Issue } from "@hanko/core/issue/types"
import { getPr } from "@hanko/core/pr/get-pr"
import type { Pr } from "@hanko/core/pr/types"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { readLinkedIssue } from "#/read-linked-issue"
import { readPrRow } from "#/read-pr-row"
import { resolveEntityId } from "#/resolve-entity-id"
import type { PrRow } from "#/types"

type Props = {
  cwd: string
  prId: string
}

/**
 * PR の詳細（PR・頼んだ Issue・変わったファイル・一覧と同じ判定）。prId は頭の4文字以上でよい。変わったファイルは、受け取り済みの入れ先と分かれたところから
 * 記録された head まで（入れ先が置き場から消えているなどで出せなければ null）。紐づく Issue が読めなければ null。
 */
export async function readPrDetail(
  props: Props,
): Promise<
  { pr: Pr; issue: Issue | null; files: ReadonlyArray<string> | null; row: PrRow } | Error
> {
  const prId = await resolveEntityId({ cwd: props.cwd, folder: "prs", text: props.prId })

  if (prId instanceof Error) {
    return prId
  }

  const pr = (await getPr({ cwd: props.cwd, prId })) ?? new Error(`PR が見つからない: ${prId}`)

  if (pr instanceof Error) {
    return pr
  }

  const remote = await getSyncRemote(props.cwd)
  const baseSha = `refs/remotes/${remote}/${pr.targetBranch}`
  const files = await getChangedFiles({ cwd: props.cwd, baseSha, headSha: pr.headSha })
  const issue = await readLinkedIssue({ cwd: props.cwd, issueId: pr.issueId })
  const row = await readPrRow({ cwd: props.cwd, remote, pr })

  return {
    pr,
    issue,
    files: files instanceof Error ? null : files,
    row,
  }
}
