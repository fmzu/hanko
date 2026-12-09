import { runSetup } from "#/check/run-setup"
import { runStep } from "#/check/run-step"
import type { CheckConfig, CheckRun } from "#/check/types"

type Props = {
  directory: string
  resultDir: string
  env: Record<string, string>
  config: CheckConfig
}

/**
 * 準備のコマンドを順に流し、全部通ったら確認を全部流す（1つ落ちても残りも流し、全部の結果を見られるようにする）。
 * 準備が落ちたら、確認は流さずにそこまでの結果を返す。ログのファイル名には設定の名前を使わない（パスに使えない文字があるため）。
 */
export async function runChecks(props: Props): Promise<ReadonlyArray<CheckRun>> {
  const base = { directory: props.directory, resultDir: props.resultDir, env: props.env }
  const runs = Array.from(await runSetup({ ...base, setup: props.config.setup }))

  if (runs.some((run) => !run.passed)) {
    return runs
  }

  for (const entry of props.config.checks.entries()) {
    runs.push(
      await runStep({
        ...base,
        name: entry[1].name,
        kind: entry[1].kind,
        command: entry[1].command,
        timeoutSeconds: entry[1].timeoutSeconds,
        logFile: `check-${entry[0] + 1}.log`,
      }),
    )
  }

  return runs
}
