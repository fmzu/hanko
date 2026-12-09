import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { buildMergeCommit } from "#/merge/build-merge-commit"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("入れ先と head を親に持つマージのコミットを作り、衝突すれば Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "",
    mainFiles: { "x.txt": "1\n" },
    branches: { a: { "x.txt": "a\n" }, b: { "x.txt": "b\n" } },
  })
  const a = pickPr(repo.prs, "a")
  const targetSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }),
  )
  const mergeSha = String(
    await buildMergeCommit({ cwd: repo.cwd, pr: a, headSha: a.headSha, targetSha }),
  )
  const parents = await gitText({
    cwd: repo.cwd,
    args: ["rev-list", "--parents", "-n1", mergeSha],
    input: null,
  })

  expect(parents).toBe(`${mergeSha} ${targetSha} ${a.headSha}`)
  expect(
    await buildMergeCommit({
      cwd: repo.cwd,
      pr: a,
      headSha: a.headSha,
      targetSha: pickPr(repo.prs, "b").headSha,
    }),
  ).toBeInstanceOf(Error)
})
