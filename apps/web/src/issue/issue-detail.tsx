import { useSuspenseQuery } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { Card } from "@/components/ui/card"
import { MarkdownText } from "@/markdown/markdown-text"
import { toRouteHash } from "@/route/to-route-hash"
import { BackLink } from "@/shell/back-link"
import { formatTime } from "@/shell/format-time"
import { readErrorMessage } from "@/shell/read-error-message"

const issueEndpoint = apiClient.api.issues.detail

type Props = {
  repo: string
  issueId: string
}

/** Issue の詳細（見るだけ）。本文とコメント */
export function IssueDetail(props: Props) {
  const query = useSuspenseQuery({
    queryKey: [issueEndpoint.$path(), props.repo, props.issueId],
    queryFn: async () => {
      const res = await issueEndpoint.$get({ query: { repo: props.repo, id: props.issueId } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
  })
  const issue = query.data.issue

  return (
    <article className="space-y-4">
      <header className="space-y-3">
        <BackLink href={toRouteHash({ repo: props.repo, view: "issues", id: null })}>
          Issue 一覧
        </BackLink>
        <h2 className="text-xl font-semibold">{issue.title}</h2>
        <p className="text-sm text-muted-foreground">
          {issue.isClosed ? "閉じた" : "開いている"}・{issue.author.name}・
          {formatTime(issue.createdAt)} に作成
        </p>
      </header>
      <Card className="gap-0 p-0">
        <div className="p-4 text-sm">
          {issue.body === "" ? (
            <p className="text-muted-foreground">本文なし</p>
          ) : (
            <MarkdownText text={issue.body} />
          )}
        </div>
      </Card>
      {issue.comments.map((comment) => (
        <Card key={comment.id} className="gap-0 p-0">
          <div className="space-y-1 p-4 text-sm">
            <p className="text-xs text-muted-foreground">
              {comment.author.name}・{formatTime(comment.at)}
            </p>
            <MarkdownText text={comment.body} />
          </div>
        </Card>
      ))}
    </article>
  )
}
