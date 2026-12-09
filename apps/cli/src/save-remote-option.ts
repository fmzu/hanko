import { setSyncRemote } from "@hanko/core/sync/set-sync-remote"
import type { CliInput } from "@/types"

/** `--remote` が付いていれば、その remote を以後使うように覚える。付いていなければ何もしない */
export async function saveRemoteOption(input: CliInput): Promise<true | Error> {
  if (input.options.remote === null) {
    return true
  }

  return setSyncRemote({ cwd: input.cwd, remote: input.options.remote })
}
