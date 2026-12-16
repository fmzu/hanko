import { expect, test } from "bun:test"
import { listRefs } from "@hanko/core/store/list-refs"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { makeInput } from "@/test/make-input"
import { prepareTaskStart } from "@/prepare-task-start"

test("題・入れ先（既定は置き場の既定のブランチ）・入れ先の先頭を集める。Issue は作らない", async () => {
  const repo = await makeBranchRepo()
  const prepared = await prepareTaskStart(
    makeInput({ cwd: repo.cwd, positionals: [], options: { title: "直す", body: "本文" } }),
  )

  expect(prepared instanceof Error ? null : prepared).toMatchObject({
    title: "直す",
    body: "本文",
    targetBranch: "main",
    warnings: [],
  })
  expect(await listRefs({ cwd: repo.cwd, prefix: "refs/hanko/issues/" })).toEqual(new Map())
})

test("題が無ければ Error", async () => {
  const repo = await makeBranchRepo()

  expect(
    await prepareTaskStart(makeInput({ cwd: repo.cwd, positionals: [], options: {} })),
  ).toBeInstanceOf(Error)
})

test("入れ先が置き場に無ければ Error", async () => {
  const repo = await makeBranchRepo()
  const prepared = await prepareTaskStart(
    makeInput({ cwd: repo.cwd, positionals: [], options: { title: "直す", target: "develop" } }),
  )

  expect(prepared instanceof Error ? prepared.message : null).toContain("置き場に無い")
})
