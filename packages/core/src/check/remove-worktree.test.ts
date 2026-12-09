import { expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeWorktree } from "#/check/remove-worktree"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

/** テスト用に、コミットが1つあるリポジトリに worktree を足す */
async function addWorktree(cwd: string): Promise<string> {
  const directory = join(await mkdtemp(join(tmpdir(), "hanko-wt-")), "worktree")

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })
  await gitText({ cwd, args: ["worktree", "add", "--quiet", "--detach", directory], input: null })

  return directory
}

test("worktree を消す", async () => {
  const cwd = await makeTempRepo()
  const directory = await addWorktree(cwd)

  await removeWorktree(cwd, directory)

  expect(await Bun.file(join(directory, ".git")).exists()).toBe(false)
  expect(
    await gitText({ cwd, args: ["worktree", "list", "--porcelain"], input: null }),
  ).not.toContain(directory)
})

test("前に途中で止まってフォルダだけ消えた worktree の記録も片付ける", async () => {
  const cwd = await makeTempRepo()
  const stale = await addWorktree(cwd)

  await rm(stale, { recursive: true, force: true })
  await removeWorktree(cwd, join(tmpdir(), "hanko-no-such-worktree"))

  expect(
    await gitText({ cwd, args: ["worktree", "list", "--porcelain"], input: null }),
  ).not.toContain(stale)
})
