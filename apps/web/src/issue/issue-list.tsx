import { useSuspenseQuery } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { Badge } from "@/components/ui/badge"
import { toRouteHash } from "@/route/to-route-hash"
import { formatTime } from "@/shell/format-time"
import { readErrorMessage } from "@/shell/read-error-message"

const issuesEndpoint = apiClient.api.issues

type Props = {
  repo: string
}

/** Issue の一覧（見るだけ）。新しく動いた順 */
export function IssueList(props: Props) {
  const query = useSuspenseQuery({
    queryKey: [issuesEndpoint.$path(), props.repo],
    queryFn: async () => {
      const res = await issuesEndpoint.$get({ query: { repo: props.repo } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
    refetchInterval: 10000,
  })
  const issues = query.data.issues.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <ul className="space-y-2">
      {issues.length === 0 ? <li className="text-sm text-muted-foreground">Issue は無い</li> : null}
      {issues.map((issue) => (
        <li key={issue.id} className="flex items-center gap-2 text-sm">
          <Badge variant={issue.isClosed ? "outline" : "default"}>
            {issue.isClosed ? "閉じた" : "開いている"}
          </Badge>
          <a
            className="hover:underline"
            href={toRouteHash({ repo: props.repo, view: "issue", id: issue.id })}
          >
            {issue.title}
          </a>
          <span className="text-xs text-muted-foreground">{formatTime(issue.updatedAt)}</span>
        </li>
      ))}
      {query.data.failures.map((failure) => (
        <li key={failure} className="text-sm text-destructive">
          読めなかった Issue: {failure}
        </li>
      ))}
    </ul>
  )
}
