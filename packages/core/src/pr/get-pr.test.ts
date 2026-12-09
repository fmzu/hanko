import { expect, test } from "bun:test"
import { getPr } from "#/pr/get-pr"
import { createPr } from "#/pr/create-pr"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("無い PR は null、ID の形が違えば Error", async () => {
  const cwd = await makeTempRepo()

  expect(await getPr({ cwd, prId: "a".repeat(32) })).toBeNull()
  expect(await getPr({ cwd, prId: "HEAD" })).toBeInstanceOf(Error)
})

test("形の違うコミットは読み飛ばし、skippedCommits に残す", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))
  const ref = `refs/hanko/prs/${prId}`
  const emptyTree = await gitText({
    cwd,
    args: ["hash-object", "-t", "tree", "--stdin", "-w"],
    input: "",
  })
  const broken = await gitText({
    cwd,
    args: ["commit-tree", String(emptyTree), "-p", ref, "-m", "hanko: x\n\n{}"],
    input: null,
  })

  await gitText({ cwd, args: ["update-ref", ref, String(broken)], input: null })

  expect(await getPr({ cwd, prId })).toMatchObject({ title: "直す", skippedCommits: [broken] })
})
