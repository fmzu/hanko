import { expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { withWorktree } from "#/check/with-worktree"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

test("コミットの中身を一時 worktree に出し、終わったら片付ける", async () => {
  const cwd = await makeTempRepo()

  await writeFile(join(cwd, "a.txt"), "中身")
  await gitText({ cwd, args: ["add", "."], input: null })
  await gitText({ cwd, args: ["commit", "--quiet", "-m", "a"], input: null })

  const commit = String(await gitText({ cwd, args: ["rev-parse", "HEAD"], input: null }))
  const seen = await withWorktree({ cwd, commit }, async (directory) => ({
    directory,
    text: await Bun.file(join(directory, "a.txt")).text(),
  }))

  expect(seen instanceof Error ? null : seen.text).toBe("中身")
  expect(seen instanceof Error ? true : existsSync(seen.directory)).toBe(false)
  expect(
    await gitText({ cwd, args: ["worktree", "list", "--porcelain"], input: null }),
  ).not.toContain("hanko-check-")
})

test("work が失敗しても片付ける", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })

  const commit = String(await gitText({ cwd, args: ["rev-parse", "HEAD"], input: null }))
  const failed = withWorktree({ cwd, commit }, async () => Promise.reject(new Error("失敗")))

  await expect(failed).rejects.toThrow("失敗")
  await failed.catch(() => null)
  expect(
    await gitText({ cwd, args: ["worktree", "list", "--porcelain"], input: null }),
  ).not.toContain("hanko-check-")
})

test("無いコミットなら Error", async () => {
  const cwd = await makeTempRepo()

  expect(await withWorktree({ cwd, commit: "1".repeat(40) }, async () => true)).toBeInstanceOf(
    Error,
  )
})
