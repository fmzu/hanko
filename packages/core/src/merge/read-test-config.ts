import { readCheckConfig } from "#/check/read-check-config"
import type { CheckConfig } from "#/check/types"

type Props = {
  cwd: string
  targetSha: string
}

/** 入れ先の設定から、合わせたあとに流し直す test の種類の確認だけを残した設定を読む。設定が無い・形が違えば Error */
export async function readTestConfig(props: Props): Promise<CheckConfig | Error> {
  const config = await readCheckConfig(props)

  if (config === null) {
    return new Error("入れ先に確認の設定（.hanko/checks.json）が無い")
  }

  if (config instanceof Error) {
    return config
  }

  return { ...config, checks: config.checks.filter((check) => check.kind === "test") }
}
