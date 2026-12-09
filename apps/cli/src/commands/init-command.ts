import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { initSync } from "@hanko/core/sync/init-sync"
import { saveRemoteOption } from "@/save-remote-option"
import { toFailure } from "@/output/to-failure"
import { toSuccess } from "@/output/to-success"
import type { CliInput, CliResult } from "@/types"

/** `hanko init [--remote <名前>]`。--remote を付けると、以後その remote と受け渡す */
export async function initCommand(input: CliInput): Promise<CliResult> {
  const remote = input.options.remote ?? (await getSyncRemote(input.cwd))
  const prepared = await initSync({ cwd: input.cwd, remote })

  if (prepared instanceof Error) {
    return toFailure(input.options, prepared)
  }

  const saved = await saveRemoteOption(input)

  if (saved instanceof Error) {
    return toFailure(input.options, saved)
  }

  return toSuccess(input.options, {
    data: { remote },
    text: `hanko を使えるようにした（remote: ${remote}）`,
    warnings: [],
  })
}
