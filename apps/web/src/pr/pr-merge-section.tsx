import type { ReactNode } from "react"
import { MergeButton } from "@/merge/merge-button"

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
 * マージ済み・閉じた PR ではボタンを出さない。ここでマージした PR は、入ったあとも「マージした」と注意を出し続ける
 */
export function PrMergeSection(props: Props) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0 space-y-1">{props.summary}</div>
      <div className="flex shrink-0 items-center gap-3">
        {props.status}
        <MergeButton
          repo={props.repo}
          prIds={[props.prId]}
          label="マージ"
          disabled={!props.mergeable || !props.isOpen}
          titles={{ [props.prId]: props.title }}
          onStarted={() => null}
          onFinished={() => null}
          hiddenUntilStarted={!props.isOpen}
        />
      </div>
    </div>
  )
}
