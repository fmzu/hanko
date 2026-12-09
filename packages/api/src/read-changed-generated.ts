import { getChangedFiles } from "@hanko/core/check/get-changed-files"
import { readGeneratedFlags } from "@hanko/core/pr/read-generated-flags"

type Props = {
  cwd: string
  baseRef: string
  headSha: string
}

/**
 * 変わったファイルについて、入れ先の `.gitattributes` の linguist-generated を読む。
 * 読めなければ何も書かれていない扱いにする（たたむかどうかの見た目だけに使うので、差分は出し続ける）
 */
export async function readChangedGenerated(props: Props): Promise<Record<string, boolean>> {
  const paths = await getChangedFiles({
    cwd: props.cwd,
    baseSha: props.baseRef,
    headSha: props.headSha,
  })

  if (paths instanceof Error) {
    return {}
  }

  const flags = await readGeneratedFlags({ cwd: props.cwd, ref: props.baseRef, paths })

  if (flags instanceof Error) {
    return {}
  }

  return flags
}
