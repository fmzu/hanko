import { openPr } from "#/pr/open-pr"
import { fetchBranches } from "#/sync/fetch-branches"
import { commitFiles } from "#/test/commit-files"
import type { makeTaskRepo } from "#/test/make-task-repo"

/** テスト用に、task の worktree でコミットし、そのブランチから入れ先へ PR を出す（置き場のブランチも受け取っておく）。PR の ID を返す */
export async function openTaskPr(repo: Awaited<ReturnType<typeof makeTaskRepo>>): Promise<string> {
  await commitFiles(repo.task.directory, { "task.txt": "task" })

  const prId = await openPr({
    cwd: repo.cwd,
    remote: "origin",
    author: { name: "A", email: "a@example.com" },
    title: "直す",
    body: "",
    sourceBranch: repo.task.branch,
    targetBranch: "main",
    issueId: repo.issueId,
  })

  await fetchBranches({ cwd: repo.cwd, remote: "origin" })

  return String(prId)
}
