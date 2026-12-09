import { expect, test } from "bun:test"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { preparePr } from "@/prepare-pr"
import { makeInput } from "@/test/make-input"

test("題・本文・ブランチを集める", async () => {
  const repo = await makeBranchRepo()
  const prepared = await preparePr(
    makeInput({ cwd: repo.cwd, positionals: [], options: { title: "直す", body: "説明" } }),
  )

  expect(prepared).toMatchObject({
    remote: "origin",
    title: "直す",
    body: "説明",
    sourceBranch: "feature",
    targetBranch: "main",
    issueId: null,
    warnings: [],
  })
})

test("題が無ければ Error", async () => {
  const repo = await makeBranchRepo()

  expect(
    await preparePr(makeInput({ cwd: repo.cwd, positionals: [], options: {} })),
  ).toBeInstanceOf(Error)
})
