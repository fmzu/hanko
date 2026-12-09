import { expect, test } from "bun:test"
import { getChangedFiles } from "#/check/get-changed-files"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("分かれたところから head までに変わったファイル（日本語や空白の名前もそのまま）", async () => {
  const cwd = await makeTempRepo()
  const baseSha = await commitFiles(cwd, { "a.txt": "a" })
  const headSha = await commitFiles(cwd, { "a.txt": "b", "フォルダ/名 前.txt": "c" })

  expect(await getChangedFiles({ cwd, baseSha, headSha })).toEqual(["a.txt", "フォルダ/名 前.txt"])
  expect(await getChangedFiles({ cwd, baseSha, headSha: "1".repeat(40) })).toBeInstanceOf(Error)
  expect(await gitText({ cwd, args: ["status", "--porcelain"], input: null })).toBe("")
})
