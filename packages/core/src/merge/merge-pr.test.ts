import { expect, test } from "bun:test"
import { mergePr } from "#/merge/merge-pr"
import { makeMergeRepo } from "#/test/make-merge-repo"

const author = { name: "人", email: "person@example.com" }

test("入れたらマージのコミットを返し、無い PR・受け取れない置き場は Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const prId = String(repo.prs.get("a")?.id)

  expect(await mergePr({ cwd: repo.cwd, remote: "origin", author, prId })).toMatchObject({
    mergeSha: expect.stringMatching(/^[0-9a-f]{40}$/),
    warning: null,
  })
  expect(
    await mergePr({ cwd: repo.cwd, remote: "origin", author, prId: "f".repeat(32) }),
  ).toBeInstanceOf(Error)
  expect(await mergePr({ cwd: repo.cwd, remote: "nothing", author, prId })).toBeInstanceOf(Error)
})
