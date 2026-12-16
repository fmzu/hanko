import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { readBranchConfig } from "#/git/read-branch-config"
import { makeTempRepo } from "#/test/make-temp-repo"

test("ブランチに結びつけた設定を読む", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["config", "branch.task/a1.hankoIssue", "abc"], input: null })

  expect(await readBranchConfig({ cwd, branch: "task/a1", name: "hankoIssue" })).toBe("abc")
})

test("設定が無ければ null", async () => {
  const cwd = await makeTempRepo()

  expect(await readBranchConfig({ cwd, branch: "task/a1", name: "hankoTarget" })).toBeNull()
})
