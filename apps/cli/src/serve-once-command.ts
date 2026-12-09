import { getAuthor } from "@hanko/core/git/get-author"
import { serveOnce } from "@hanko/core/serve/serve-once"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { formatServeReport } from "@/output/format-serve-report"
import { toFailure } from "@/output/to-failure"
import { toSuccess } from "@/output/to-success"
import type { CliInput, CliResult } from "@/types"

/** `hanko serve --once`。今のリポジトリを1回だけ見回り、起きたことを結果として返す */
export async function serveOnceCommand(input: CliInput): Promise<CliResult> {
  const author = await getAuthor(input.cwd)

  if (author instanceof Error) {
    return toFailure(input.options, author)
  }

  const report = await serveOnce({ cwd: input.cwd, remote: await getSyncRemote(input.cwd), author })

  if (report instanceof Error) {
    return toFailure(input.options, report)
  }

  const lines = formatServeReport(report)

  return toSuccess(input.options, {
    data: { report },
    text: lines.length === 0 ? "変わったことは無い" : lines.join("\n"),
    warnings: [],
  })
}
