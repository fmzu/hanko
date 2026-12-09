import { isAncestor } from "#/git/is-ancestor"

type Props = {
  cwd: string
  commits: ReadonlyArray<string>
  targetSha: string
}

/** commits が全部 targetSha からたどれるか（全部が入れ先に入っているか） */
export async function isAllContained(props: Props): Promise<boolean | Error> {
  for (const commit of props.commits) {
    const contained = await isAncestor({
      cwd: props.cwd,
      ancestor: commit,
      descendant: props.targetSha,
    })

    if (contained !== true) {
      return contained
    }
  }

  return true
}
