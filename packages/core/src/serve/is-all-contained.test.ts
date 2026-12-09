import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { isAllContained } from "#/serve/is-all-contained"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("全部が入れ先からたどれれば true、1つでも外れれば false、無いコミットは Error", async () => {
  const cwd = await makeTempRepo()
  const first = await commitFiles(cwd, { "a.txt": "a" })
  const second = await commitFiles(cwd, { "b.txt": "b" })

  await gitText({ cwd, args: ["switch", "--quiet", "--detach", first], input: null })

  const side = await commitFiles(cwd, { "c.txt": "c" })

  expect(await isAllContained({ cwd, commits: [first, second], targetSha: second })).toBe(true)
  expect(await isAllContained({ cwd, commits: [first, side], targetSha: second })).toBe(false)
  expect(await isAllContained({ cwd, commits: [], targetSha: second })).toBe(true)
  expect(
    await isAllContained({ cwd, commits: [first, "f".repeat(40)], targetSha: second }),
  ).toBeInstanceOf(Error)
})
