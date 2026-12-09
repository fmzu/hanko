import { prepareCheck } from "#/check/prepare-check"
import { runChecks } from "#/check/run-checks"
import { toCheckEnv } from "#/check/to-check-env"
import { toFinishedResult } from "#/check/to-finished-result"
import { withWorktree } from "#/check/with-worktree"
import { writeCheckResult } from "#/check/write-check-result"
import type { CheckResult } from "#/check/types"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  remote: string
  pr: Pr
  headSha: string
}

/**
 * PR の head 1つに確認を流し、結果を `<.git>/hanko/checks/<PR>/<head>/` に残して返す。
 * 流す前に running を書いておき、serve が途中で止まっても「流し終えていない」ことが分かるようにする。
 */
export async function checkPrHead(props: Props): Promise<CheckResult | Error> {
  const prepared = await prepareCheck(props)

  if (prepared instanceof Error) {
    return prepared
  }

  const started = await writeCheckResult(prepared.resultDir, prepared.result)
  const config = prepared.config

  if (started instanceof Error || config === null) {
    return started instanceof Error ? started : prepared.result
  }

  const env = toCheckEnv(props.pr, props.headSha, prepared.result.targetSha)
  const runs = await withWorktree({ cwd: props.cwd, commit: props.headSha }, (directory) =>
    runChecks({ directory, resultDir: prepared.resultDir, env, config }),
  )
  const finished = toFinishedResult(prepared.result, runs, config)
  const written = await writeCheckResult(prepared.resultDir, finished)

  return written instanceof Error ? written : finished
}
