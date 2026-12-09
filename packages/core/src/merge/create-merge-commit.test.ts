import { expect, test } from "bun:test"
import { createMergeCommit } from "#/merge/create-merge-commit"
import { gitText } from "#/git/git-text"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("入れ先と head を親に持つコミットを、ブランチを動かさずに作る", async () => {
  const repo = await makeBranchRepo()
  const targetSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }),
  )
  const headSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "feature"], input: null }),
  )
  const tree = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "feature^{tree}"], input: null }),
  )
  const merged = String(
    await createMergeCommit({ cwd: repo.cwd, tree, targetSha, headSha, message: "Merge PR" }),
  )

  expect(
    await gitText({
      cwd: repo.cwd,
      args: ["rev-list", "--parents", "-n", "1", merged],
      input: null,
    }),
  ).toBe(`${merged} ${targetSha} ${headSha}`)
  expect(await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null })).toBe(targetSha)
})
