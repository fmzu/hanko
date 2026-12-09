import { tryMerge } from "#/merge/try-merge"
import type { MergeProblem } from "#/merge/types"

type Props = {
  cwd: string
  targetSha: string
  headSha: string
}

/** 入れ先と head を合わせてみて、衝突すれば承認できない理由を返す */
export async function readConflictProblems(props: Props): Promise<ReadonlyArray<MergeProblem>> {
  const trial = await tryMerge(props)

  if (trial instanceof Error) {
    return [{ kind: "unknown", message: `入れ先と合わせられるか確かめられない: ${trial.message}` }]
  }

  if (trial.conflict) {
    return [{ kind: "conflict", message: `入れ先と衝突する: ${trial.files.join(", ")}` }]
  }

  return []
}
