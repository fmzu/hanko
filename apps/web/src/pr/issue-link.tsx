import { toRouteHash } from "@/route/to-route-hash"

type Props = {
  repo: string
  issueId: string | null
  /** 読めなかったときは null（ID の頭だけ出す） */
  title: string | null
}

/** 一覧の行に出す、紐づく Issue へのリンク。何の依頼を片づける PR かを、詳細を開かずに分かるようにする */
export function IssueLink(props: Props) {
  if (props.issueId === null) {
    return null
  }

  return (
    <a
      className="block text-xs text-muted-foreground hover:underline"
      href={toRouteHash({ repo: props.repo, view: "issue", id: props.issueId })}
    >
      Issue: {props.title ?? props.issueId.slice(0, 7)}
    </a>
  )
}
