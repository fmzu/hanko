import { useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { Card } from "@/components/ui/card"
import { toOutcomeLabel } from "@/merge/to-outcome-label"
import { readErrorMessage } from "@/shell/read-error-message"

const mergeEndpoint = apiClient.api.merges[":id"]

type Props = {
  jobId: string
  /** PR の id → 題名。始めたときの一覧から作る */
  titles: Record<string, string>
}

/**
 * まとめてマージの進み具合。終わるまで 1 秒ごとに読み、1件ずつ「入った・止めた・試していない」を出す。
 * 終わったら PR の一覧を読み直す（入った PR が一覧に残って見えないように）。
 */
export function MergeProgress(props: Props) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: [mergeEndpoint.$path(), props.jobId],
    queryFn: async () => {
      const res = await mergeEndpoint.$get({ param: { id: props.jobId } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      const progress = await res.json()
      if (progress.job.status === "done") {
        await queryClient.invalidateQueries({ queryKey: [apiClient.api.prs.$path()] })
      }
      return progress
    },
    refetchInterval: (state) => (state.state.data?.job.status === "done" ? false : 1000),
  })
  const job = query.data?.job ?? null

  return (
    <Card className="gap-0 p-0">
      <div className="space-y-2 p-4 text-sm">
        <p className="font-medium">
          {job === null || job.status === "running"
            ? "まとめてマージ中…"
            : "まとめてマージが終わった"}
        </p>
        {query.error === null ? null : <p className="text-destructive">{query.error.message}</p>}
        {job?.prIds.map((prId, index) => (
          <p key={prId}>
            {index + 1}. {props.titles[prId] ?? prId.slice(0, 7)}:{" "}
            {toOutcomeLabel(job.outcomes[index] ?? null)}
          </p>
        ))}
        {job?.warnings.map((warning) => (
          <p key={warning} className="text-destructive">
            {warning}
          </p>
        ))}
      </div>
    </Card>
  )
}
