import type { CheckResult } from "@hanko/core/check/types"
import { ClockIcon } from "lucide-react"
import { CheckRunRow } from "@/pr/check-run-row"
import { toMarkLabels } from "@/pr/to-mark-labels"

type Props = {
  repo: string
  prId: string
  check: CheckResult | null
}

/** 今の head の確認の結果。コマンドごとに、合否と時間の見出しを並べる（ログは見出しを押して開く） */
export function CheckRuns(props: Props) {
  if (props.check === null) {
    return (
      <section className="space-y-2 py-4 text-sm">
        <h3 className="font-semibold">確認</h3>
        <p className="inline-flex items-center gap-1 text-muted-foreground">
          <ClockIcon className="size-4" aria-hidden="true" />
          確認待ち
        </p>
      </section>
    )
  }

  const check = props.check
  const markLabels = toMarkLabels(check.marks)

  return (
    <section className="space-y-2 py-4 text-sm">
      <h3 className="font-semibold">確認</h3>
      {check.message === null ? null : <p className="text-muted-foreground">{check.message}</p>}
      {markLabels.length === 0 ? null : (
        <p className="text-xs text-muted-foreground">目印: {markLabels.join("・")}</p>
      )}
      {check.runs.map((run) => (
        <CheckRunRow
          key={run.logFile}
          repo={props.repo}
          prId={props.prId}
          headSha={check.headSha}
          run={run}
        />
      ))}
    </section>
  )
}
