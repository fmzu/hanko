import type { Author } from "#/event/types"
import { mergeNextPr } from "#/merge/merge-next-pr"
import type { MergeOutcome, MergeReport } from "#/merge/types"
import { sendRecords } from "#/sync/send-records"

type Props = {
  cwd: string
  remote: string
  author: Author
  prIds: ReadonlyArray<string>
  /** 1件ずつ結果が決まるたびに呼ぶ（画面に進み具合を出すため） */
  onOutcome: (outcome: MergeOutcome) => void
}

/**
 * 人が選んだ順に PR を1件ずつマージする（設計書 6.5）。1件止まったら、そこで止めて残りは試さない
 * （前の PR が入っている前提で選んだかもしれないため）。どこまで入り、どれが何の理由で止まったかを返す。
 * 最後に記録を、マージした置き場（remote）へ送り、送れなければ warnings に入れる（手元には残り、次に書いたときや serve が送り直す）。
 */
export async function mergePrs(props: Props): Promise<MergeReport> {
  const outcomes: Array<MergeOutcome> = []

  for (const prId of props.prIds) {
    const stopped = outcomes.some((outcome) => outcome.status !== "merged")
    const outcome = await mergeNextPr({ ...props, prId, stopped })

    outcomes.push(outcome)
    props.onOutcome(outcome)
  }

  const sendFailure = await sendRecords({ cwd: props.cwd, remote: props.remote })
  const warnings = sendFailure === null ? [] : [`記録を置き場へ送れない: ${sendFailure}`]

  return { outcomes, warnings }
}
