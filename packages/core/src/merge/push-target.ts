import { runGit } from "#/git/run-git"
import type { PushedTarget } from "#/merge/types"
import { toPushedTarget } from "#/merge/to-pushed-target"

type Props = {
  cwd: string
  remote: string
  branch: string
  commit: string
  /** 承認の判定に使った入れ先の先頭。置き場の入れ先がちょうどこれのときだけ送る */
  targetSha: string
}

/**
 * マージのコミットを入れ先のブランチへ送る。`--force-with-lease` で、置き場の入れ先が判定に使った先頭のときだけ書く
 * （先へ進んだときだけでなく、巻き戻されたときにも、消したはずのコミットを戻さずに弾くため）。
 * 動いていて弾かれたら "moved"、置き場のフックが断ったなどそれ以外なら理由つきの Error。
 */
export async function pushTarget(props: Props): Promise<PushedTarget | Error> {
  const ref = `refs/heads/${props.branch}`
  const output = await runGit({
    cwd: props.cwd,
    args: [
      "push",
      "--porcelain",
      `--force-with-lease=${ref}:${props.targetSha}`,
      "--",
      props.remote,
      `${props.commit}:${ref}`,
    ],
    input: null,
  })

  return toPushedTarget(output, props.branch)
}
