import { useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { readErrorMessage } from "@/shell/read-error-message"

const mergeEndpoint = apiClient.api.merges[":id"]

/**
 * 始めたまとめてマージを、終わるまで 1 秒ごとに読む（jobId が null なら読まない）。
 * 終わったら PR の一覧を読み直す（入った PR が一覧に残って見えないように）
 */
export function useMergeJob(jobId: string | null) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: [mergeEndpoint.$path(), jobId],
    enabled: jobId !== null,
    queryFn: async () => {
      const res = await mergeEndpoint.$get({ param: { id: jobId ?? "" } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      const progress = await res.json()
      if (progress.job.status === "done") {
        await queryClient.invalidateQueries({ queryKey: [apiClient.api.prs.$path()] })
      }
      return progress.job
    },
    refetchInterval: (state) => (state.state.data?.status === "done" ? false : 1000),
  })
}
