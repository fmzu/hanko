import { expect, test } from "bun:test"
import { mkdir, realpath } from "node:fs/promises"
import { join } from "node:path"
import { gitText } from "#/git/git-text"
import { getProcessLockPath } from "#/lock/get-process-lock-path"
import { makeTempRepo } from "#/test/make-temp-repo"

test(".git の中の hanko/merge.lock を返す", async () => {
  const cwd = await realpath(await makeTempRepo())

  expect(await getProcessLockPath(cwd)).toBe(join(cwd, ".git", "hanko", "merge.lock"))
})

test("worktree の中から呼んでも、同じ場所になる", async () => {
  const cwd = await realpath(await makeTempRepo())
  const worktree = `${cwd}-worktree`

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "初回"], input: null })
  await mkdir(join(cwd, ".git"), { recursive: true })
  await gitText({ cwd, args: ["worktree", "add", "--quiet", "-b", "w", worktree], input: null })

  expect(await getProcessLockPath(worktree)).toBe(join(cwd, ".git", "hanko", "merge.lock"))
})

test("git のリポジトリでなければ Error", async () => {
  expect(await getProcessLockPath("/hanko-test-no-such-folder")).toBeInstanceOf(Error)
})
