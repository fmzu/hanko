import { removeWorktree } from "#/check/remove-worktree"
import { addTaskWorktree } from "#/task/add-task-worktree"
import { deleteTaskBranch } from "#/task/delete-task-branch"
import { planTaskWorktree } from "#/task/plan-task-worktree"
import type { TaskWorktree } from "#/task/plan-task-worktree"
import { writeTaskConfig } from "#/task/write-task-config"

type Props = {
  cwd: string
  shortId: string
  issueId: string
  target: string
  /** 入れ先の今の先頭のコミット（ブランチはここから分ける） */
  base: string
}

/**
 * `task/<Issue の短い ID>` のブランチと worktree を作り、Issue と入れ先を結びつける。
 * 同じ名前のブランチや同じ場所がもうあれば git が断る（既にあるものは消さない）。
 * 結びつけに失敗したら、ここで作ったブランチと worktree を消してから Error を返す。
 */
export async function createTaskWorktree(props: Props): Promise<TaskWorktree | Error> {
  const place = await planTaskWorktree(props)

  if (place instanceof Error) {
    return place
  }

  const added = await addTaskWorktree({ cwd: props.cwd, place, base: props.base })

  if (added instanceof Error) {
    return added
  }

  const written = await writeTaskConfig({ ...props, branch: place.branch })

  if (written instanceof Error) {
    await removeWorktree(props.cwd, place.directory)
    await deleteTaskBranch({ cwd: props.cwd, branch: place.branch })

    return written
  }

  return place
}
