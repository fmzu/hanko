import { expect, test } from "bun:test"
import { listRefs } from "@hanko/core/store/list-refs"
import { commitFiles } from "@hanko/core/test/commit-files"
import { makeTaskRepo } from "@hanko/core/test/make-task-repo"
import { makeInput } from "@/test/make-input"
import { submitTaskPr } from "@/submit-task-pr"

test("PR を出し、prCreated: true と元・入れ先・Issue を返す", async () => {
  const repo = await makeTaskRepo()

  await commitFiles(repo.task.directory, { "a.txt": "a" })

  const result = await submitTaskPr(
    makeInput({ cwd: repo.task.directory, positionals: [], options: { json: true } }),
    {
      remote: "origin",
      branch: repo.task.branch,
      issueId: repo.issueId,
      targetBranch: "main",
      warnings: ["注意"],
    },
  )

  expect(JSON.parse(result.stdout)).toMatchObject({
    ok: true,
    prCreated: true,
    sourceBranch: repo.task.branch,
    targetBranch: "main",
    issueId: repo.issueId,
    warnings: ["注意"],
  })
})

test("入れるものが無ければ PR を出さず失敗する", async () => {
  const repo = await makeTaskRepo()
  const result = await submitTaskPr(
    makeInput({ cwd: repo.task.directory, positionals: [], options: {} }),
    {
      remote: "origin",
      branch: repo.task.branch,
      issueId: repo.issueId,
      targetBranch: "main",
      warnings: [],
    },
  )

  expect(result.exitCode).toBe(1)
  expect(await listRefs({ cwd: repo.cwd, prefix: "refs/hanko/prs/" })).toEqual(new Map())
})
