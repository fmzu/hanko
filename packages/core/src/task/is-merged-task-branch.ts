import type { Pr } from "#/pr/types"

type Props = {
  prs: ReadonlyArray<Pr>
  branch: string
}

/**
 * ブランチを元にした PR がマージ済みで、まだ開いている PR（出し直しなど）が無いか。
 * 閉じただけの PR は、やり直しに使うことがあるので数えない。
 */
export function isMergedTaskBranch(props: Props): boolean {
  const fromBranch = props.prs.filter((pr) => pr.sourceBranch === props.branch)

  return (
    fromBranch.some((pr) => pr.state === "merged") && !fromBranch.some((pr) => pr.state === "open")
  )
}
