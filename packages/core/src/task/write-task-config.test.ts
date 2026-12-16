import { expect, test } from "bun:test"
import { readBranchConfig } from "#/git/read-branch-config"
import { writeTaskConfig } from "#/task/write-task-config"
import { makeTempRepo } from "#/test/make-temp-repo"

test("Issue と入れ先をブランチに結びつける", async () => {
  const cwd = await makeTempRepo()
  const props = { cwd, branch: "task/ab12", issueId: "abc123", target: "release/1.0" }

  expect(await writeTaskConfig(props)).toBe(true)
  expect(await readBranchConfig({ cwd, branch: "task/ab12", name: "hankoIssue" })).toBe("abc123")
  expect(await readBranchConfig({ cwd, branch: "task/ab12", name: "hankoTarget" })).toBe(
    "release/1.0",
  )
})

test("設定を書けなければ Error", async () => {
  expect(
    await writeTaskConfig({ cwd: "/", branch: "task/ab12", issueId: "a", target: "main" }),
  ).toBeInstanceOf(Error)
})
