import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { addWorktree } from "#/check/add-worktree"
import { removeWorktree } from "#/check/remove-worktree"

type Props = {
  cwd: string
  commit: string
}

/**
 * コミットを一時 worktree に出して work を呼び、終わったら（失敗しても）worktree を片付ける。
 * 作業中のフォルダを汚さずに、PR の head の中身で確認を流すため。
 * 片付けのたびに `worktree prune` もして、serve を途中で止めたときに残った worktree の記録を消す。
 */
export async function withWorktree<T>(
  props: Props,
  work: (directory: string) => Promise<T>,
): Promise<T | Error> {
  const parent = await mkdtemp(join(tmpdir(), "hanko-check-")).catch(
    (error) => new Error(String(error)),
  )

  if (parent instanceof Error) {
    return new Error(`一時フォルダを作れない: ${parent.message}`)
  }

  const directory = join(parent, "worktree")

  try {
    const added = await addWorktree({ cwd: props.cwd, directory, commit: props.commit })

    if (added instanceof Error) {
      return added
    }

    return await work(directory)
  } finally {
    await removeWorktree(props.cwd, directory)
    await rm(parent, { recursive: true, force: true })
  }
}
