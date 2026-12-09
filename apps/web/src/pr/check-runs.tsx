import type { CheckResult } from "@hanko/core/check/types"
import { CircleCheckIcon, CircleXIcon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CheckLog } from "@/pr/check-log"
import { toMarkLabels } from "@/pr/to-mark-labels"
import { toRunLabel } from "@/pr/to-run-label"

type Props = {
  repo: string
  prId: string
  check: CheckResult | null
}

/** 今の head の確認の結果。コマンドごとの合否（通ったものはアイコンだけ）と時間を並べ、ログは開いたものだけ読む */
export function CheckRuns(props: Props) {
  const openState = useState<string | null>(null)
  const openLog = openState[0]
  const setOpenLog = openState[1]

  if (props.check === null) {
    return (
      <section className="space-y-2 py-4 text-sm">
        <h3 className="font-semibold">確認</h3>
        <p className="text-muted-foreground">確認はまだ流れていない（serve の見回りを待つ）</p>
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
        <div key={run.logFile} className="space-y-1">
          <div className="flex items-center gap-2">
            {run.passed ? (
              <CircleCheckIcon className="size-4 text-green-700" aria-label={toRunLabel(run)} />
            ) : (
              <span className="inline-flex items-center gap-1 text-red-700">
                <CircleXIcon className="size-4" aria-hidden="true" />
                {toRunLabel(run)}
              </span>
            )}
            <span className="font-mono">{run.name}</span>
            <span className="text-xs text-muted-foreground">
              {run.kind === run.name ? "" : `${run.kind}・`}
              {Math.round(run.durationMs / 100) / 10} 秒
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setOpenLog(openLog === run.logFile ? null : run.logFile)}
            >
              {openLog === run.logFile ? "ログを閉じる" : "ログを開く"}
            </Button>
          </div>
          {openLog === run.logFile ? (
            <CheckLog
              repo={props.repo}
              prId={props.prId}
              headSha={check.headSha}
              logFile={run.logFile}
            />
          ) : null}
        </div>
      ))}
    </section>
  )
}
