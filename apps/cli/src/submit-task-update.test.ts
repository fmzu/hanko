import { expect, test } from "bun:test"
import { getCommit } from "@hanko/core/git/get-commit"
import { commitFiles } from "@hanko/core/test/commit-files"
import { makeTaskRepo } from "@hanko/core/test/make-task-repo"
import { openTaskPr } from "@hanko/core/test/open-task-pr"
import { getPr } from "@hanko/core/pr/get-pr"
import { makeInput } from "@/test/make-input"
import { submitTaskUpdate } from "@/submit-task-update"

test("元のブランチを置き場へ送るだけで、PR は出し直さない", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)
  const head = await commitFiles(repo.task.directory, { "more.txt": "more" })
  const pr = await getPr({ cwd: repo.cwd, prId })

  if (pr === null || pr instanceof Error) {
    throw new Error("PR が読めない")
  }

  const result = await submitTaskUpdate(
    makeInput({ cwd: repo.task.directory, positionals: [], options: { json: true } }),
    { remote: "origin", pr, warnings: [] },
  )

  expect(JSON.parse(result.stdout)).toMatchObject({
    ok: true,
    prCreated: false,
    id: prId,
    headSha: head,
  })
  expect(
    await getCommit({ cwd: repo.remotePath, revision: `refs/heads/${repo.task.branch}` }),
  ).toBe(head)
})

test("置き場に送れなければ失敗する", async () => {
  const repo = await makeTaskRepo()
  const prId = await openTaskPr(repo)
  const pr = await getPr({ cwd: repo.cwd, prId })

  if (pr === null || pr instanceof Error) {
    throw new Error("PR が読めない")
  }

  const result = await submitTaskUpdate(
    makeInput({ cwd: repo.task.directory, positionals: [], options: {} }),
    { remote: "nowhere", pr, warnings: [] },
  )

  expect(result.exitCode).toBe(1)
})
