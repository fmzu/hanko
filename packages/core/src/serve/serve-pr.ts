import type { Author } from "#/event/types"
import type { Pr } from "#/pr/types"
import { findOutsideMerge } from "#/serve/find-outside-merge"
import { recordOutsideMerge } from "#/serve/record-outside-merge"
import { serveOpenPr } from "#/serve/serve-open-pr"
import { toServedError } from "#/serve/to-served-error"
import type { ServedPr } from "#/serve/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  pr: Pr
}

/**
 * 開いている PR 1件を見回る。外でマージされていればマージ済みにして紐づく Issue を閉じ（閉じ損ねても次の見回りでやり直す）、
 * まだなら head の動きを記録して確認を流す（serveOpenPr）。失敗は例外にせず error に入れる。
 */
export async function servePr(props: Props): Promise<ServedPr> {
  const mergedSha = await findOutsideMerge(props)

  if (mergedSha instanceof Error) {
    return toServedError(props.pr.id, null, mergedSha.message)
  }

  if (mergedSha === null) {
    return serveOpenPr(props)
  }

  return recordOutsideMerge(props, mergedSha)
}
