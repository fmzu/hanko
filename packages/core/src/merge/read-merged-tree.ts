import { tryMerge } from "#/merge/try-merge"

type Props = {
  cwd: string
  targetSha: string
  headSha: string
}

/** 入れ先と head を合わせた木を返す。衝突すれば、衝突したファイルの名前つきの Error */
export async function readMergedTree(props: Props): Promise<string | Error> {
  const trial = await tryMerge(props)

  if (trial instanceof Error) {
    return trial
  }

  if (trial.conflict) {
    return new Error(`入れ先と衝突する: ${trial.files.join(", ")}`)
  }

  return trial.tree
}
