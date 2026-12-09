import { expect, test } from "bun:test"
import { getCurrentBranch } from "#/git/get-current-branch"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

test("今いるブランチの名前を返す", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["switch", "--quiet", "-c", "feature/x"], input: null })

  expect(await getCurrentBranch(cwd)).toBe("feature/x")
})

test("detached HEAD なら null", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })
  await gitText({ cwd, args: ["switch", "--quiet", "--detach"], input: null })

  expect(await getCurrentBranch(cwd)).toBeNull()
})

test("同じ名前のタグがあっても、ブランチの名前をそのまま返す", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["switch", "--quiet", "-c", "main"], input: null })
  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })
  await gitText({ cwd, args: ["tag", "main"], input: null })

  expect(await getCurrentBranch(cwd)).toBe("main")
})
