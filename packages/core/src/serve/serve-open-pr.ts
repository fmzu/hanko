import type { Author } from "#/event/types"
import type { Pr } from "#/pr/types"
import { ensureCheckResult } from "#/serve/ensure-check-result"
import { getPrHeads } from "#/serve/get-pr-heads"
import { recordNewHead } from "#/serve/record-new-head"
import { toServedError } from "#/serve/to-served-error"
import type { ServedPr } from "#/serve/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  pr: Pr
}

/**
 * 開いていて、まだ入っていない PR 1件を見回る。置き場の元のブランチの今の先頭を head とし、記録と違えば「head が動いた」を記録する。
 * その head にまだ確認を流していなければ流す（head ごとに結果を持つので、前の head の結果は自然に古くなる）。
 * 失敗しても例外にせず、理由を error に入れて返す（1件の失敗で他の PR の見回りを止めないため）。
 */
export async function serveOpenPr(props: Props): Promise<ServedPr> {
  const heads = await getPrHeads(props)

  if (heads instanceof Error) {
    return toServedError(props.pr.id, null, heads.message)
  }

  const moved = await recordNewHead({ ...props, heads })

  if (moved instanceof Error) {
    return toServedError(props.pr.id, heads.headSha, moved.message)
  }

  const checked = await ensureCheckResult({ ...props, ...heads })
  const served = { prId: props.pr.id, headSha: heads.headSha, headMoved: moved, merged: false }

  if (checked instanceof Error) {
    return { ...served, result: null, ranCheck: false, error: checked.message }
  }

  return { ...served, ...checked, error: null }
}
