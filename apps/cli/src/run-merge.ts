import type { Author } from "@hanko/core/event/types"
import type { ProcessLockHolder } from "@hanko/core/lock/types"
import { withProcessLock } from "@hanko/core/lock/with-process-lock"
import { mergeSelectedPrs } from "@/merge-selected-prs"
import { toFailure } from "@/output/to-failure"
import { toLockWaitMessage } from "@/to-lock-wait-message"
import { toMergeResult } from "@/to-merge-result"
import type { CliInput, CliResult, MergeCandidate, Terminal } from "@/types"

type Props = {
  input: CliInput
  terminal: Terminal
  author: Author
  remote: string
  candidates: ReadonlyArray<MergeCandidate>
}

/**
 * 人が y と答えたあとのマージ。見回りや別のマージがプロセスをまたいだ鍵を持っていれば、空くまで待つ
 * （見回りは確認を流す間ずっと鍵を持つので、数分かかることがある）。最後に、記録を送れなかった注意を出す。
 */
export async function runMerge(props: Props): Promise<CliResult> {
  const lock = {
    cwd: props.input.cwd,
    purpose: "merge",
    wait: true,
    onWait: (holder: ProcessLockHolder | null, path: string) =>
      props.terminal.write(toLockWaitMessage(holder, path)),
  } as const
  const report = await withProcessLock(lock, () =>
    mergeSelectedPrs({ ...props, cwd: props.input.cwd }),
  )

  if (report instanceof Error) {
    return toFailure(props.input.options, report)
  }

  for (const warning of report.warnings) {
    props.terminal.write(`注意: ${warning}\n`)
  }

  return toMergeResult(props.input.options, report)
}
