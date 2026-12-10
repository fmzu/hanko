import { type ReactNode, useState } from "react"
import { MergeProgress } from "@/merge/merge-progress"
import { StartMergeButton } from "@/merge/start-merge-button"

type Props = {
  repo: string
  prId: string
  title: string
  /** 今マージできるか（確認に合格し、衝突が無い） */
  mergeable: boolean
  /** PR が開いているか。閉じた・マージ済みならボタンは出さない */
  isOpen: boolean
  /** 左に置く見出し（題名・作った人など） */
  summary: ReactNode
  /** ボタンのすぐ左に置く状態の札（押せる・押せない理由がボタンの隣で分かるように） */
  status: ReactNode
}

/**
 * PR の詳細の見出しの行。左に見出し、右端に状態の札とその1件をマージするボタンを並べる（題名から右へ目が流れた先で押せるように）。
 * マージできないときは押せないボタンを出し、隣の札で理由が分かる。
 * マージが入ると PR はマージ済みになりボタンは消えるが、始めたマージの結果と警告は出し続ける
 */
export function PrMergeSection(props: Props) {
  const jobState = useState<string | null>(null)
  const jobId = jobState[0]
  const setJobId = jobState[1]

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">{props.summary}</div>
        <div className="flex shrink-0 items-center gap-3">
          {props.status}
          {props.isOpen ? (
            <StartMergeButton
              repo={props.repo}
              prIds={[props.prId]}
              label="マージ"
              disabled={!props.mergeable}
              onStarted={setJobId}
            />
          ) : null}
        </div>
      </div>
      {jobId === null ? null : (
        <MergeProgress jobId={jobId} titles={{ [props.prId]: props.title }} />
      )}
    </div>
  )
}
