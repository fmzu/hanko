import type { CheckResult } from "@hanko/core/check/types"
import { LoaderCircleIcon } from "lucide-react"
import { CheckRunRow } from "@/pr/check-run-row"
import { toMarkLabels } from "@/pr/to-mark-labels"
import { cn } from "@/lib/utils"

type Props = {
  repo: string
  prId: string
  check: CheckResult | null
  /** 確認を待っているか（流れている途中・新しい head をまだ見ていない）。待っている間の結果は古いので灰色にする */
  pending: boolean
}

/**
 * 今の head の確認の結果。コマンドごとに、合否と時間の見出しを並べる（ログは見出しを押して開く）。
 * 確認を待っている間は、見出しの横で回るアイコンを出し、残っている結果を灰色にする（古い合格を今の合格と見まちがえないように）
 */
export function CheckRuns(props: Props) {
  const check = props.check
  const markLabels = check === null ? [] : toMarkLabels(check.marks)

  return (
    <section className="space-y-2 py-4 text-sm">
      <h3 className="inline-flex items-center gap-2 font-semibold">
        確認
        {props.pending || check === null ? (
          <LoaderCircleIcon
            className="size-4 animate-spin text-muted-foreground motion-reduce:animate-none"
            aria-label="確認待ち"
          />
        ) : null}
      </h3>
      {check === null ? null : (
        <div className={cn("space-y-2", props.pending ? "opacity-50" : "")}>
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
        </div>
      )}
    </section>
  )
}
