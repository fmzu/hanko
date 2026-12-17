import { getCommit } from "#/git/get-commit"
import { gitText } from "#/git/git-text"
import { deleteTaskBranch } from "#/task/delete-task-branch"
import type { TaskWorktree } from "#/task/plan-task-worktree"

type Props = {
  cwd: string
  place: TaskWorktree
  base: string
}

/**
 * base から新しいブランチを分けて、worktree に出す。失敗したとき、git が先に作ったブランチが残るので、
 * ここで作ったものだけ消す（失敗の前からあったブランチは消さない）。
 */
export async function addTaskWorktree(props: Props): Promise<true | Error> {
  const branchRef = `refs/heads/${props.place.branch}`
  const existed = !((await getCommit({ cwd: props.cwd, revision: branchRef })) instanceof Error)
  const args = ["worktree", "add", "--quiet", "-b", props.place.branch, "--"]
  const added = await gitText({
    cwd: props.cwd,
    args: [...args, props.place.directory, props.base],
    input: null,
  })

  if (!(added instanceof Error)) {
    return true
  }

  if (!existed) {
    await deleteTaskBranch({ cwd: props.cwd, branch: props.place.branch })
  }

  return added
}
