import { runStep } from "#/check/run-step"
import type { CheckRun } from "#/check/types"

type Props = {
  directory: string
  resultDir: string
  env: Record<string, string>
  setup: ReadonlyArray<ReadonlyArray<string>>
}

/** 準備のコマンドに決まった時間切れ（準備は設定に時間を書けないため） */
const setupTimeoutSeconds = 1800

/** 準備のコマンドを順に流す。1つ落ちたらそこで止める（準備が済んでいないと確認の結果に意味が無いため） */
export async function runSetup(props: Props): Promise<ReadonlyArray<CheckRun>> {
  const runs: Array<CheckRun> = []

  for (const entry of props.setup.entries()) {
    const run = await runStep({
      directory: props.directory,
      resultDir: props.resultDir,
      env: props.env,
      name: `setup ${entry[0] + 1}`,
      kind: "setup",
      command: entry[1],
      timeoutSeconds: setupTimeoutSeconds,
      logFile: `setup-${entry[0] + 1}.log`,
    })

    runs.push(run)

    if (!run.passed) {
      return runs
    }
  }

  return runs
}
