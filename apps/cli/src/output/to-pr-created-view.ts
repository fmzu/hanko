import { toSafeText } from "@/output/to-safe-text"

type Props = {
  prId: string
  shortId: string
  pr: { title: string; sourceBranch: string; targetBranch: string; issueId: string | null }
}

type PrCreatedView = {
  data: {
    id: string
    shortId: string
    sourceBranch: string
    targetBranch: string
    issueId: string | null
  }
  text: string
}

/** `pr create` で出した PR を、JSON に入れる中身と人向けの1行にする */
export function toPrCreatedView(props: Props): PrCreatedView {
  const branches = `${props.pr.sourceBranch} → ${props.pr.targetBranch}`

  return {
    data: {
      id: props.prId,
      shortId: props.shortId,
      sourceBranch: props.pr.sourceBranch,
      targetBranch: props.pr.targetBranch,
      issueId: props.pr.issueId,
    },
    text: `PR を出した: ${props.shortId} ${branches} ${toSafeText(props.pr.title)}`,
  }
}
