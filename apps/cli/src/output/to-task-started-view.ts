import { toSafeText } from "@/output/to-safe-text"

type Props = {
  issueId: string
  shortId: string
  title: string
  branch: string
  directory: string
  targetBranch: string
}

type TaskStartedView = {
  data: {
    id: string
    shortId: string
    branch: string
    directory: string
    targetBranch: string
  }
  text: string
}

/** `task start` で始めた作業を、JSON に入れる中身と人向けの文にする（作業場所は、AI が移る先なので絶対パスで出す） */
export function toTaskStartedView(props: Props): TaskStartedView {
  const lines = [
    `作業を始めた: Issue ${props.shortId} ${toSafeText(props.title)}`,
    `ブランチ: ${props.branch}（入れ先 ${props.targetBranch}）`,
    `作業場所: ${toSafeText(props.directory)}`,
  ]

  return {
    data: {
      id: props.issueId,
      shortId: props.shortId,
      branch: props.branch,
      directory: props.directory,
      targetBranch: props.targetBranch,
    },
    text: lines.join("\n"),
  }
}
