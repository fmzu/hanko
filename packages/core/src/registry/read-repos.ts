import { z } from "zod"
import { parseJson } from "#/event/parse-json"

/** repos.json の形。repos は登録したリポジトリの作業フォルダ（git の一番上）の絶対パス */
const reposSchema = z.object({ repos: z.array(z.string().min(1)) })

/** 登録したリポジトリの一覧を読む。ファイルがまだ無ければ空。読めない・形が違えば Error（勝手に上書きして消さないため） */
export async function readRepos(file: string): Promise<ReadonlyArray<string> | Error> {
  const source = Bun.file(file)

  if (!(await source.exists())) {
    return []
  }

  const json = parseJson(await source.text())
  const parsed = json instanceof Error ? null : reposSchema.safeParse(json.value)

  if (parsed === null || !parsed.success) {
    return new Error(`登録したリポジトリの一覧が読めない: ${file}`)
  }

  return parsed.data.repos
}
