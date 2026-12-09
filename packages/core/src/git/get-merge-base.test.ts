import { expect, test } from "bun:test"
import { getMergeBase } from "#/git/get-merge-base"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("分かれた2つのコミットの、共通の祖先を返す", async () => {
  const cwd = await makeTempRepo()
  const base = await commitFiles(cwd, { "a.txt": "a" })
  const left = await commitFiles(cwd, { "b.txt": "b" })
  await gitText({ cwd, args: ["checkout", "--quiet", "-b", "other", base], input: null })
  const right = await commitFiles(cwd, { "c.txt": "c" })

  expect(await getMergeBase({ cwd, left, right })).toBe(base)
})

test("コミットでなければ Error", async () => {
  const cwd = await makeTempRepo()

  expect(await getMergeBase({ cwd, left: "nope", right: "HEAD" })).toBeInstanceOf(Error)
})
