import type { Pr } from "#/pr/types"

type Props = {
  prs: ReadonlyArray<Pr>
  sourceBranch: string
  targetBranch: string
}

/** 同じ元 → 入れ先で開いている PR（AI がやり直して同じ PR を重ねて出したのに気づけるように） */
export function findDuplicatePrs(props: Props): ReadonlyArray<Pr> {
  return props.prs.filter(
    (pr) =>
      pr.state === "open" &&
      pr.sourceBranch === props.sourceBranch &&
      pr.targetBranch === props.targetBranch,
  )
}
