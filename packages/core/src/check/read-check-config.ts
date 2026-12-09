import { runGit } from "#/git/run-git"
import { parseJson } from "#/event/parse-json"
import { checkConfigSchema } from "#/check/check-config-schema"
import type { CheckConfig } from "#/check/types"

type Props = {
  cwd: string
  targetSha: string
}

/**
 * 入れ先のコミットにある `.hanko/checks.json` を読む（PR の側の設定は読まない）。
 * 入れ先はブランチ名でなく SHA で受け取る（読んでいるあいだに入れ先が動いても、どの時点の設定か決まるように）。
 * ファイルが無ければ null、形が違えば Error。
 */
export async function readCheckConfig(props: Props): Promise<CheckConfig | null | Error> {
  const output = await runGit({
    cwd: props.cwd,
    args: ["show", `${props.targetSha}:.hanko/checks.json`],
    input: null,
  })

  if (output.exitCode !== 0) {
    return null
  }

  const json = parseJson(output.stdout)
  const parsed = json instanceof Error ? null : checkConfigSchema.safeParse(json.value)

  if (parsed === null || !parsed.success) {
    return new Error(
      `.hanko/checks.json の形が違う: ${parsed === null ? "JSON として読めない" : parsed.error.message}`,
    )
  }

  return parsed.data
}
