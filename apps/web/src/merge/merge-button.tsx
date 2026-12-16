import { useMutation } from "@tanstack/react-query"
import { CheckIcon, LoaderCircleIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { apiClient } from "@/api-client"
import { Button } from "@/components/ui/button"
import { isReselected } from "@/merge/is-reselected"
import { toMergeButtonState } from "@/merge/to-merge-button-state"
import { toMergeNotes } from "@/merge/to-merge-notes"
import { useMergeJob } from "@/merge/use-merge-job"
import { readErrorMessage } from "@/shell/read-error-message"

const mergesEndpoint = apiClient.api.merges

type Props = {
  repo: string
  prIds: ReadonlyArray<string>
  /** ボタンの文字 */
  label: string
  /** prIds が空でなくても押せなくする（マージできない PR の詳細など） */
  disabled: boolean
  /** PR の id → 題名。止まった PR の名前を出すのに使う（入った PR は一覧から消えるので、始めたときに覚える） */
  titles: Record<string, string>
  /** マージを頼む直前（返事を待つ間も選んだ PR を変えさせないため） */
  onStarted: () => void
  /** 始めたマージが終わったか、断られたか、進み具合を読めなくなった。選んだ PR はそれまで残しておく */
  onFinished: () => void
  /** まだマージを始めていなければ何も出さない（マージ済みの PR の詳細。始めたマージの結果と注意は出し続ける） */
  hiddenUntilStarted: boolean
}

type Started = {
  jobId: string
  prIds: ReadonlyArray<string>
  titles: Record<string, string>
}

/**
 * 選んだ PR を、渡された順にまとめてマージする（人が押したときだけ。AI が CLI から始める道は無い）。
 * 進み具合はボタンの中で見せる（回るアイコン →「マージした」）。止まった PR があるときだけ、隣に理由を出す
 */
export function MergeButton(props: Props) {
  const startedState = useState<Started | null>(null)
  const started = startedState[0]
  const setStarted = startedState[1]
  const job = useMergeJob(started?.jobId ?? null)
  const mutation = useMutation({
    mutationFn: async () => {
      const prIds = Array.from(props.prIds)
      const res = await mergesEndpoint.$post({ json: { repo: props.repo, prIds } })
      if (!res.ok) throw new Error(readErrorMessage(await res.text()))
      const body = await res.json()
      return { jobId: body.job.id, prIds, titles: props.titles }
    },
    onMutate: () => props.onStarted(),
    onError: () => props.onFinished(),
    onSuccess: (result) => setStarted(result),
  })
  const state = toMergeButtonState({
    pending: mutation.isPending,
    started:
      started === null
        ? null
        : { job: job.data ?? null, prIds: started.prIds, failed: job.error !== null },
    prIds: props.prIds,
  })
  const finished = job.data?.status === "done" ? job.data : null
  const shown = started !== null && !isReselected(started.prIds, props.prIds) ? started : null
  const notes = finished === null || shown === null ? [] : toMergeNotes(finished, shown.titles)
  const errors = [mutation.error, job.error].filter((error) => error !== null)
  const ended = finished !== null || job.error !== null
  const onFinished = props.onFinished

  useEffect(() => {
    if (ended) {
      onFinished()
    }
  }, [ended, onFinished])

  if (props.hiddenUntilStarted && started === null && !mutation.isPending) {
    return null
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        disabled={props.disabled || props.prIds.length === 0 || state !== "idle"}
        onClick={() => mutation.mutate()}
      >
        {state === "running" ? (
          <LoaderCircleIcon
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />
        ) : null}
        {state === "merged" ? <CheckIcon aria-hidden="true" /> : null}
        {state === "running" ? "マージ中" : null}
        {state === "merged" ? "マージした" : null}
        {state === "idle" ? props.label : null}
      </Button>
      {[...errors.map((error) => error.message), ...notes].map((note, index) => (
        <span key={index} className="text-sm text-destructive">
          {note}
        </span>
      ))}
    </div>
  )
}
