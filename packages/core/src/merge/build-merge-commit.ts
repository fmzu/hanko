import { createMergeCommit } from "#/merge/create-merge-commit"
import { readMergedTree } from "#/merge/read-merged-tree"
import { toMergeMessage } from "#/merge/to-merge-message"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  pr: Pr
  headSha: string
  targetSha: string
}

/** 入れ先と head を合わせたマージのコミットを作る（まだどのブランチも指さない）。衝突すれば Error */
export async function buildMergeCommit(props: Props): Promise<string | Error> {
  const tree = await readMergedTree(props)

  if (tree instanceof Error) {
    return tree
  }

  return createMergeCommit({ ...props, tree, message: toMergeMessage(props.pr) })
}
