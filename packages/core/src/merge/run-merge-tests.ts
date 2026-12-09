import { runChecks } from "#/check/run-checks"
import { toCheckEnv } from "#/check/to-check-env"
import { toFinishedResult } from "#/check/to-finished-result"
import type { CheckConfig, CheckResult } from "#/check/types"
import { withWorktree } from "#/check/with-worktree"
import { writeCheckResult } from "#/check/write-check-result"
import { startMergeTests } from "#/merge/start-merge-tests"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  pr: Pr
  mergeSha: string
  targetSha: string
  config: CheckConfig
}

/**
 * マージのコミットを一時 worktree に出し、準備と test の種類の確認を流す（1件ずつは通っても、合わせると壊れるのを捕まえる）。
 * 結果とログは、マージのコミットの SHA の場所に残す（startMergeTests）。
 */
export async function runMergeTests(props: Props): Promise<CheckResult | Error> {
  const start = await startMergeTests({ ...props, prId: props.pr.id })

  if (start instanceof Error) {
    return start
  }

  const env = toCheckEnv(props.pr, props.mergeSha, props.targetSha)
  const runs = await withWorktree({ cwd: props.cwd, commit: props.mergeSha }, (directory) =>
    runChecks({ directory, resultDir: start.resultDir, env, config: props.config }),
  )
  const finished = toFinishedResult(start.started, runs, props.config)
  const written = await writeCheckResult(start.resultDir, finished)

  return written instanceof Error ? written : finished
}
