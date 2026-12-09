import { getRemoteDefaultBranch } from "@hanko/core/sync/get-remote-default-branch"
import type { CliInput } from "@/types"

/** PR の入れ先のブランチを決める。`--target` が無ければ置き場の既定のブランチ。分からなければ指定を促す Error */
export async function resolveTargetBranch(
  input: CliInput,
  remote: string,
): Promise<string | Error> {
  if (input.options.target !== null) {
    return input.options.target
  }

  const defaultBranch = await getRemoteDefaultBranch({ cwd: input.cwd, remote })

  if (defaultBranch === null) {
    return new Error(
      "置き場の既定のブランチが分からない。--target で入れ先のブランチを指定してください",
    )
  }

  return defaultBranch
}
