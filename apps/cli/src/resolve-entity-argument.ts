import { pullBeforeRead } from "@hanko/core/sync/pull-before-read"
import { findEntityId } from "@/find-entity-id"
import type { CliInput, EntityFolder } from "@/types"

/**
 * コマンドの最初の言葉を Issue か PR の ID として読む。先に置き場から受け取るので、
 * 別の PC で作られたものの短い ID でも当てられる。受け取れなかったことは注意として返す。
 */
export async function resolveEntityArgument(
  input: CliInput,
  folder: EntityFolder,
): Promise<{ id: string; warnings: ReadonlyArray<string> } | Error> {
  const text = input.positionals[0]

  if (text === undefined) {
    return new Error(`${folder === "issues" ? "Issue" : "PR"} の ID を指定してください`)
  }

  const warning = await pullBeforeRead(input.cwd)
  const id = await findEntityId({ cwd: input.cwd, folder, text })

  if (id instanceof Error) {
    return id
  }

  return { id, warnings: warning === null ? [] : [warning] }
}
