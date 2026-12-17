import { gitText } from "#/git/git-text"
import { createIssue } from "#/issue/create-issue"
import { fetchBranches } from "#/sync/fetch-branches"
import { createTaskWorktree } from "#/task/create-task-worktree"
import type { TaskWorktree } from "#/task/plan-task-worktree"
import { prepareTaskBase } from "#/task/prepare-task-base"
import { makeBranchRepo } from "#/test/make-branch-repo"

/**
 * テスト用に、置き場と clone（main は置き場へ送ってある）を作り、task start と同じ形の worktree を1つ作る
 * （Issue・ブランチ・worktree・結びつけの設定）。
 */
export async function makeTaskRepo(): Promise<{
  cwd: string
  remotePath: string
  issueId: string
  task: TaskWorktree
}> {
  const repo = await makeBranchRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(await createIssue({ cwd: repo.cwd, author, title: "直す", body: "" }))

  await gitText({ cwd: repo.cwd, args: ["switch", "--quiet", "main"], input: null })
  await fetchBranches({ cwd: repo.cwd, remote: "origin" })

  const base = String(await prepareTaskBase({ cwd: repo.cwd, remote: "origin", target: "main" }))
  const task = await createTaskWorktree({
    cwd: repo.cwd,
    shortId: issueId.slice(0, 7),
    issueId,
    target: "main",
    base,
  })

  if (task instanceof Error) {
    throw task
  }

  return { ...repo, issueId, task }
}
