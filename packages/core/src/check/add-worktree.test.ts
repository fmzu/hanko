import { expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { addWorktree } from "#/check/add-worktree"
import { removeWorktree } from "#/check/remove-worktree"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("コミットの中身を、別のフォルダに出す", async () => {
  const cwd = await makeTempRepo()
  const commit = await commitFiles(cwd, { "a.txt": "中身" })
  const parent = await mkdtemp(join(tmpdir(), "hanko-wt-"))
  const directory = join(parent, "worktree")

  expect(await addWorktree({ cwd, directory, commit })).not.toBeInstanceOf(Error)
  expect(await Bun.file(join(directory, "a.txt")).text()).toBe("中身")

  await removeWorktree(cwd, directory)
  await rm(parent, { recursive: true, force: true })
})

test("コミットでなければ Error", async () => {
  const cwd = await makeTempRepo()
  const parent = await mkdtemp(join(tmpdir(), "hanko-wt-"))

  expect(
    await addWorktree({ cwd, directory: join(parent, "worktree"), commit: "nope" }),
  ).toBeInstanceOf(Error)

  await rm(parent, { recursive: true, force: true })
})
