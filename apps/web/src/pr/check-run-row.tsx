import type { CheckRun } from "@hanko/core/check/types"
import { CircleCheckIcon, CircleXIcon } from "lucide-react"
import { useState } from "react"
import { CheckLog } from "@/pr/check-log"
import { toRunLabel } from "@/pr/to-run-label"

type Props = {
  repo: string
  prId: string
  headSha: string
  run: CheckRun
}

/**
 * 確認のコマンド1つ。見出しを押すとログを開け閉めする（差分のファイルと同じ形）。
 * 通らなかったものは、理由を見たいので最初から開く。ログは開いたときに読む
 */
export function CheckRunRow(props: Props) {
  const openState = useState(!props.run.passed)
  const open = openState[0]
  const setOpen = openState[1]
  const run = props.run

  return (
    <section className="overflow-hidden rounded-md border">
      <button
        type="button"
        className="flex w-full items-center gap-2 bg-muted/60 px-3 py-2 text-left text-xs"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="text-muted-foreground">{open ? "▾" : "▸"}</span>
        {run.passed ? (
          <CircleCheckIcon className="size-4 text-green-700" aria-label={toRunLabel(run)} />
        ) : (
          <span className="inline-flex items-center gap-1 text-red-700">
            <CircleXIcon className="size-4" aria-hidden="true" />
            {toRunLabel(run)}
          </span>
        )}
        <span className="font-mono font-semibold">{run.name}</span>
        <span className="text-muted-foreground">
          {run.kind === run.name ? "" : `${run.kind}・`}
          {Math.round(run.durationMs / 100) / 10} 秒
        </span>
      </button>
      {open ? (
        <div className="border-t">
          <CheckLog
            repo={props.repo}
            prId={props.prId}
            headSha={props.headSha}
            logFile={run.logFile}
          />
        </div>
      ) : null}
    </section>
  )
}
