import { getAuthor } from "@hanko/core/git/get-author"
import type { Author } from "@hanko/core/event/types"
import { resolveEntityArgument } from "@/resolve-entity-argument"
import type { CliInput, EntityFolder } from "@/types"

/** 今ある Issue か PR に書くコマンド（comment・close・review）の前準備。書く先と、書いた人を決める */
export async function resolveEntityWrite(
  input: CliInput,
  folder: EntityFolder,
): Promise<{ id: string; author: Author; warnings: ReadonlyArray<string> } | Error> {
  const author = await getAuthor(input.cwd)

  if (author instanceof Error) {
    return author
  }

  const resolved = await resolveEntityArgument(input, folder)

  if (resolved instanceof Error) {
    return resolved
  }

  return { id: resolved.id, author, warnings: resolved.warnings }
}
