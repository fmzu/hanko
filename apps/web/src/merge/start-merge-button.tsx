import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/api-client"
import { Button } from "@/components/ui/button"
import { readErrorMessage } from "@/shell/read-error-message"

const mergesEndpoint = apiClient.api.merges

type Props = {
  repo: string
  prIds: ReadonlyArray<string>
  /** ボタンの文字 */
  label: string
  /** prIds が空でなくても押せなくする（マージできない PR の詳細など） */
  disabled: boolean
  onStarted: (jobId: string) => void
}

/** 選んだ PR を、選んだ順にまとめてマージし始める（人が押したときだけ。AI が CLI から始める道は無い） */
export function StartMergeButton(props: Props) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: async () => {
      const res = await mergesEndpoint.$post({
        json: { repo: props.repo, prIds: Array.from(props.prIds) },
      })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      return await res.json()
    },
    onSuccess: async (started) => {
      props.onStarted(started.job.id)
      await queryClient.invalidateQueries({ queryKey: [apiClient.api.prs.$path()] })
    },
  })

  return (
    <div className="flex items-center gap-2">
      <Button
        disabled={props.disabled || props.prIds.length === 0 || mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        {props.label}
      </Button>
      {mutation.error === null ? null : (
        <span className="text-sm text-destructive">{mutation.error.message}</span>
      )}
    </div>
  )
}
