import type { Author } from "#/event/types"
import { recordHeadMove } from "#/pr/record-head-move"
import type { Pr } from "#/pr/types"
import { checkNewHead } from "#/serve/check-new-head"

type Props = {
  cwd: string
  author: Author
  pr: Pr
  heads: { headSha: string; targetSha: string }
}

/**
 * 元のブランチの先頭が動いていれば「head が動いた」を記録する。動いていれば true、同じなら false。
 * 記録してよい新しい head かは checkNewHead で確かめる。
 */
export async function recordNewHead(props: Props): Promise<boolean | Error> {
  const checked = await checkNewHead(props)

  if (checked !== true) {
    return checked
  }

  const moved = await recordHeadMove({ ...props, prId: props.pr.id, headSha: props.heads.headSha })

  if (moved instanceof Error) {
    return new Error(`head が動いたことを記録できない: ${moved.message}`)
  }

  return true
}
