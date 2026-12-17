import type { Pr } from "#/pr/types"

type Props = {
  prs: ReadonlyArray<Pr>
  sourceBranch: string
  targetBranch: string
}

/** 元のブランチ → 入れ先のブランチで開いている PR（無ければ null。複数あれば一覧で先頭＝更新の新しいもの） */
export function findOpenPr(props: Props): Pr | null {
  return (
    props.prs.find(
      (pr) =>
        pr.state === "open" &&
        pr.sourceBranch === props.sourceBranch &&
        pr.targetBranch === props.targetBranch,
    ) ?? null
  )
}
