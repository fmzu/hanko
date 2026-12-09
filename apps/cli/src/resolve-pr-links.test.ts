import { expect, test } from "bun:test"
import { gitText } from "@hanko/core/git/git-text"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { resolvePrLinks } from "@/resolve-pr-links"
import { makeInput } from "@/test/make-input"

test("指定が無ければ、今いるブランチから置き場の既定のブランチへ", async () => {
  const repo = await makeBranchRepo()

  expect(
    await resolvePrLinks(makeInput({ cwd: repo.cwd, positionals: [], options: {} }), "origin"),
  ).toEqual({ sourceBranch: "feature", targetBranch: "main", issueId: null })
})

test("--source と --target を優先する", async () => {
  const repo = await makeBranchRepo()

  expect(
    await resolvePrLinks(
      makeInput({ cwd: repo.cwd, positionals: [], options: { source: "a", target: "b" } }),
      "origin",
    ),
  ).toMatchObject({ sourceBranch: "a", targetBranch: "b" })
})

test("ブランチの上にいない・既定のブランチが分からないときは、指定を促す Error", async () => {
  const repo = await makeBranchRepo()

  await gitText({ cwd: repo.cwd, args: ["switch", "--quiet", "--detach"], input: null })

  expect(
    await resolvePrLinks(makeInput({ cwd: repo.cwd, positionals: [], options: {} }), "origin"),
  ).toBeInstanceOf(Error)
  expect(
    await resolvePrLinks(
      makeInput({ cwd: await makeTempRepo(), positionals: [], options: { source: "a" } }),
      "origin",
    ),
  ).toBeInstanceOf(Error)
})
