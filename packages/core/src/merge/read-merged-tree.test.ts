import { expect, test } from "bun:test"
import { readMergedTree } from "#/merge/read-merged-tree"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("合わせられれば木を返し、衝突すればファイルの名前つきの Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "",
    mainFiles: { "x.txt": "1\n" },
    branches: { a: { "x.txt": "a\n" }, b: { "x.txt": "b\n" }, c: { "c.txt": "c" } },
  })
  const heads = (name: string, other: string) => ({
    cwd: repo.cwd,
    headSha: pickPr(repo.prs, name).headSha,
    targetSha: pickPr(repo.prs, other).headSha,
  })

  expect(await readMergedTree(heads("c", "a"))).toMatch(/^[0-9a-f]{40}$/)
  expect(String(await readMergedTree(heads("b", "a")))).toBe("Error: 入れ先と衝突する: x.txt")
})
