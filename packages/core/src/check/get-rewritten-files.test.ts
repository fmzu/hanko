import { expect, test } from "bun:test"
import { getRewrittenFiles } from "#/check/get-rewritten-files"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("書きかえた・消した・名前を変えたファイルだけを出し、足しただけのファイルは出さない", async () => {
  const cwd = await makeTempRepo()
  const baseSha = await commitFiles(cwd, { "a.ts": "a", "b.ts": "b", "c.ts": "c" })

  await gitText({ cwd, args: ["rm", "--quiet", "b.ts"], input: null })
  await gitText({ cwd, args: ["mv", "c.ts", "d.ts"], input: null })

  const headSha = await commitFiles(cwd, { "a.ts": "a2", "e.ts": "e" })

  expect(await getRewrittenFiles({ cwd, baseSha, headSha })).toEqual(["a.ts", "b.ts", "c.ts"])
})
