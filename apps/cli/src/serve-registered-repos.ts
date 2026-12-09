import { basename } from "node:path"
import type { ApiContext } from "@hanko/api/types"
import { readRepos } from "@hanko/core/registry/read-repos"
import { serveRepo } from "@hanko/core/serve/serve-repo"
import { formatServeReport } from "@/output/format-serve-report"
import { toOneLine } from "@/output/to-one-line"
import { toSafeText } from "@/output/to-safe-text"

/**
 * 登録した全部のリポジトリを1つずつ見回り、ログの行を返す（行の頭にリポジトリのフォルダの名前）。
 * 1つのリポジトリが失敗しても、ほかは見回る。一覧が読めなければ、その理由の1行。
 */
export async function serveRegisteredRepos(context: ApiContext): Promise<ReadonlyArray<string>> {
  const repos = await readRepos(context.reposFile)

  if (repos instanceof Error) {
    return [`エラー: ${repos.message}`]
  }

  const lines: Array<string> = []

  for (const repo of repos) {
    const report = await serveRepo({ locks: context.locks, repo })
    const reportLines =
      report instanceof Error
        ? [`エラー: ${toOneLine(toSafeText(report.message))}`]
        : formatServeReport(report)

    lines.push(...reportLines.map((line) => `[${basename(repo)}] ${line}`))
  }

  return lines
}
