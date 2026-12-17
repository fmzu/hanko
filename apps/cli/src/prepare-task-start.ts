import type { Author } from "@hanko/core/event/types"
import { prepareTaskBase } from "@hanko/core/task/prepare-task-base"
import { readTitledDraft } from "@/read-titled-draft"
import { receiveForTask } from "@/receive-for-task"
import { resolveTargetBranch } from "@/resolve-target-branch"
import type { CliInput } from "@/types"

type PreparedTaskStart = {
  author: Author
  title: string
  body: string
  targetBranch: string
  base: string
  warnings: ReadonlyArray<string>
}

/**
 * `task start` で Issue を立てる前に、確かめられることを全部確かめる（Issue は消せないので、
 * 入れ先が無いなどで失敗するなら、Issue を作る前に分かるようにする）。
 */
export async function prepareTaskStart(input: CliInput): Promise<PreparedTaskStart | Error> {
  const draft = await readTitledDraft(input)

  if (draft instanceof Error) {
    return draft
  }

  const received = await receiveForTask(input.cwd)

  if (received instanceof Error) {
    return received
  }

  const targetBranch = await resolveTargetBranch(input, received.remote)

  if (targetBranch instanceof Error) {
    return targetBranch
  }

  const base = await prepareTaskBase({
    cwd: input.cwd,
    remote: received.remote,
    target: targetBranch,
  })

  if (base instanceof Error) {
    return base
  }

  return { ...draft, targetBranch, base, warnings: received.warnings }
}
