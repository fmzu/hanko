import { expect, test } from "bun:test"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { gitText } from "#/git/git-text"
import { hasUncommittedChanges } from "#/git/has-uncommitted-changes"
import { makeTempRepo } from "#/test/make-temp-repo"
import { commitFiles } from "#/test/commit-files"

test("変更が無ければ false", async () => {
  const cwd = await makeTempRepo()

  await commitFiles(cwd, { "a.txt": "a" })

  expect(await hasUncommittedChanges(cwd)).toBe(false)
})

test("追跡していない新しいファイルも書きかけに数える", async () => {
  const cwd = await makeTempRepo()

  await writeFile(join(cwd, "new.txt"), "new")

  expect(await hasUncommittedChanges(cwd)).toBe(true)
})

test("追跡しているファイルを書きかえていても true", async () => {
  const cwd = await makeTempRepo()

  await commitFiles(cwd, { "a.txt": "a" })
  await writeFile(join(cwd, "a.txt"), "b")

  expect(await hasUncommittedChanges(cwd)).toBe(true)
})

test("git のリポジトリでなければ Error", async () => {
  expect(await hasUncommittedChanges("/")).toBeInstanceOf(Error)
})

test("追跡していないファイルを出さない設定でも、新しいファイルを書きかけに数える", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["config", "status.showUntrackedFiles", "no"], input: null })
  await writeFile(join(cwd, "new.txt"), "new")

  expect(await hasUncommittedChanges(cwd)).toBe(true)
})
