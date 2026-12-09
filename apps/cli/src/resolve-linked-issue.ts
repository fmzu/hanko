import { findEntityId } from "@/find-entity-id"
import type { CliInput } from "@/types"

/** `--issue` で指定された Issue（短くてもよい）の ID。指定が無ければ null */
export async function resolveLinkedIssue(input: CliInput): Promise<string | null | Error> {
  if (input.options.issue === null) {
    return null
  }

  return findEntityId({ cwd: input.cwd, folder: "issues", text: input.options.issue })
}
