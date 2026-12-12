import { runGit } from "#/git/run-git"
import { parseJson } from "#/event/parse-json"

type Props = {
  cwd: string
  commit: string
  path: string
}

/**
 * あるコミットの package.json の scripts を、比べられる文字列にする。
 * ファイルが無ければ scripts も無いのと同じに扱う（scripts の無い package.json を足しただけで変わったことにしない）。読めなければ null
 */
export async function getPackageScripts(props: Props): Promise<string | null> {
  const output = await runGit({
    cwd: props.cwd,
    args: ["show", `${props.commit}:${props.path}`],
    input: null,
  })

  if (output.exitCode !== 0) {
    return JSON.stringify(null)
  }

  const json = parseJson(output.stdout)

  if (json instanceof Error || typeof json.value !== "object" || json.value === null) {
    return null
  }

  return JSON.stringify(Reflect.get(json.value, "scripts") ?? null)
}
