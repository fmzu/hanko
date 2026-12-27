import { useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { readErrorMessage } from "@/shell/read-error-message"

const mergeEndpoint = apiClient.api.merges[":id"]

/** serve が進み具合を持っていないとき（起動し直すと、始めたマージの進み具合は消える）に出す文 */
const lostMessage = "serve が起動し直したので、マージの結果は一覧で確かめる"

/**
 * 始めたまとめてマージを、終わるまで 1 秒ごとに読む（jobId が null なら読まない）。
 * 終わったら PR の一覧を読み直す（入った PR が一覧に残って見えないように）。
 * serve が起動し直して進み具合が消えていたら、一覧を読み直したうえで、その旨の Error にする
 */
export function useMergeJob(jobId: string | null) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: [mergeEndpoint.$path(), jobId],
    enabled: jobId !== null,
    queryFn: async () => {
      const res = await mergeEndpoint.$get({ param: { id: jobId ?? "" } })
      if (res.status === 404) {
        await queryClient.invalidateQueries({ queryKey: [apiClient.api.prs.$path()] })
        throw new Error(lostMessage)
      }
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
