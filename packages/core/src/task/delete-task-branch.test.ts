import { expect, test } from "bun:test"
import { getCommit } from "#/git/get-commit"
import { gitText } from "#/git/git-text"
import { readBranchConfig } from "#/git/read-branch-config"
import { deleteTaskBranch } from "#/task/delete-task-branch"
import { makeTempRepo } from "#/test/make-temp-repo"

async function makeTaskBranch(): Promise<string> {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })
  await gitText({ cwd, args: ["branch", "task/ab12"], input: null })
  await gitText({ cwd, args: ["config", "branch.task/ab12.hankoIssue", "abc"], input: null })

  return cwd
}

test("ブランチと結びつけた設定を消す", async () => {
  const cwd = await makeTaskBranch()

  expect(await deleteTaskBranch({ cwd, branch: "task/ab12" })).toBe(true)
  expect(await getCommit({ cwd, revision: "refs/heads/task/ab12" })).toBeInstanceOf(Error)
  expect(await readBranchConfig({ cwd, branch: "task/ab12", name: "hankoIssue" })).toBeNull()
})

test("ブランチが無ければ Error", async () => {
  const cwd = await makeTaskBranch()

  expect(await deleteTaskBranch({ cwd, branch: "task/none" })).toBeInstanceOf(Error)
})

test("正しくない名前は git に渡さず Error", async () => {
  const cwd = await makeTaskBranch()

  expect(await deleteTaskBranch({ cwd, branch: "--all" })).toBeInstanceOf(Error)
})
