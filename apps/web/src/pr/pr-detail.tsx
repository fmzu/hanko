import { useSuspenseQuery } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { Card } from "@/components/ui/card"
import { CheckRuns } from "@/pr/check-runs"
import { PrDiff } from "@/pr/pr-diff"
import { PrMergeSection } from "@/pr/pr-merge-section"
import { PrTalk } from "@/pr/pr-talk"
import { StatusTag } from "@/pr/status-tag"
import { toStatusTags } from "@/pr/to-status-tags"
import { formatTime } from "@/shell/format-time"
import { readErrorMessage } from "@/shell/read-error-message"

const detailEndpoint = apiClient.api.prs.detail

type Props = {
  repo: string
  prId: string
}

/**
 * PR の詳細。頼んだこと（Issue）・変わったファイル・確認の結果とログ・レビューとコメント。差分は開けば見られる。
 * 開いている PR は、ここからもマージできる
 */
export function PrDetail(props: Props) {
  const query = useSuspenseQuery({
    queryKey: [detailEndpoint.$path(), props.repo, props.prId],
    queryFn: async () => {
      const res = await detailEndpoint.$get({ query: { repo: props.repo, id: props.prId } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
    refetchInterval: 5000,
  })
  const detail = query.data

  return (
    <article className="space-y-4">
      <header>
        <PrMergeSection
          repo={props.repo}
          prId={detail.pr.id}
          title={detail.pr.title}
          mergeable={detail.row.approvable}
          isOpen={detail.pr.state === "open"}
          summary={
            <>
              <h2 className="text-xl font-semibold">{detail.pr.title}</h2>
              <p className="text-sm text-muted-foreground">
                {detail.pr.sourceBranch} → {detail.pr.targetBranch}・{detail.pr.state}・
                {detail.pr.author.name}・{formatTime(detail.pr.createdAt)} に作成・head{" "}
                {detail.pr.headSha.slice(0, 7)}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                {toStatusTags(detail.row).map((tag) => (
                  <StatusTag key={tag.kind} tag={tag} />
                ))}
              </div>
              {detail.row.problems.length === 0 ? null : (
                <ul className="list-disc pl-5 text-sm text-muted-foreground">
                  {detail.row.problems.map((problem) => (
                    <li key={problem.message}>{problem.message}</li>
                  ))}
                </ul>
              )}
            </>
          }
        />
      </header>
      <Card className="gap-0 p-0">
        <div className="space-y-2 p-4 text-sm">
          <h3 className="font-medium">頼んだこと</h3>
          {detail.issue === null ? (
            <p className="text-muted-foreground">紐づく Issue は無い</p>
          ) : (
            <p className="whitespace-pre-wrap">
              <span className="font-medium">{detail.issue.title}</span>
              {"\n"}
              {detail.issue.body}
            </p>
          )}
          {detail.pr.body === "" ? null : <p className="whitespace-pre-wrap">{detail.pr.body}</p>}
        </div>
      </Card>
      <Card className="gap-0 p-0">
        <div className="space-y-2 p-4 text-sm">
          <h3 className="font-medium">変わったファイル</h3>
          {detail.files === null ? (
            <p className="text-muted-foreground">出せない（入れ先をまだ受け取っていない）</p>
          ) : (
            <ul className="font-mono text-xs">
              {detail.files.map((file) => (
                <li key={file}>{file}</li>
              ))}
            </ul>
          )}
          <PrDiff repo={props.repo} prId={props.prId} headSha={detail.row.headSha} />
        </div>
      </Card>
      <CheckRuns repo={props.repo} prId={props.prId} check={detail.row.check} />
      <PrTalk pr={detail.pr} />
    </article>
  )
}
