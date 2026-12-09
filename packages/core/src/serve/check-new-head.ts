import { isAncestor } from "#/git/is-ancestor"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  pr: Pr
  heads: { headSha: string; targetSha: string }
}

/**
 * 元のブランチの先頭が、記録すべき新しい head かを確かめる。新しければ true、前と同じなら false。
 * 新しい先頭が入れ先にもう入っている（入れ先まで巻き戻した・遅れたブランチを送り直した）ときは Error にする
 * （記録すると、外でマージされたものと見分けられず、マージ済みにしてしまうため）。
 */
export async function checkNewHead(props: Props): Promise<boolean | Error> {
  if (props.heads.headSha === props.pr.headSha) {
    return false
  }

  const contained = await isAncestor({
    cwd: props.cwd,
    ancestor: props.heads.headSha,
    descendant: props.heads.targetSha,
  })

  if (contained instanceof Error) {
    return contained
  }

  if (contained) {
    return new Error(
      "元のブランチの先頭が入れ先にもう入っている（巻き戻した？）。入れるものが無いので記録しない",
    )
  }

  return true
}
