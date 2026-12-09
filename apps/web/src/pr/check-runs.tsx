import type { CheckResult } from "@hanko/core/check/types"
import { CircleCheckIcon, CircleXIcon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CheckLog } from "@/pr/check-log"
import { toCheckLabel } from "@/pr/to-check-label"
import { toMarkLabels } from "@/pr/to-mark-labels"
import { toRunLabel } from "@/pr/to-run-label"

type Props = {
  repo: string
  prId: string
  check: CheckResult | null
}

/** 今の head の確認の結果。コマンドごとの合否と時間を並べ、ログは開いたものだけ読む */
export function CheckRuns(props: Props) {
  const openState = useState<string | null>(null)
  const openLog = openState[0]
  const setOpenLog = openState[1]

  if (props.check === null) {
    return (
      <Card className="gap-0 p-0">
        <p className="p-4 text-sm text-muted-foreground">
          確認はまだ流れていない（serve の見回りを待つ）
        </p>
      </Card>
    )
  }

  const check = props.check

  return (
    <Card className="gap-0 p-0">
      <div className="space-y-2 p-4 text-sm">
        <h3 className="font-medium">確認（{toCheckLabel(check)}）</h3>
        {check.message === null ? null : <p className="text-muted-foreground">{check.message}</p>}
        <p className="text-xs text-muted-foreground">
          目印: {toMarkLabels(check.marks).join("・") || "なし"}
        </p>
        {check.runs.map((run) => (
          <div key={run.logFile} className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 ${run.passed ? "text-green-700" : "text-red-700"}`}
              >
                {run.passed ? (
                  <CircleCheckIcon className="size-4" aria-hidden="true" />
                ) : (
                  <CircleXIcon className="size-4" aria-hidden="true" />
                )}
                {toRunLabel(run)}
              </span>
              <span className="font-mono">{run.name}</span>
              <span className="text-xs text-muted-foreground">
                {run.kind}・{Math.round(run.durationMs / 100) / 10} 秒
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
      </div>
    </Card>
  )
}
