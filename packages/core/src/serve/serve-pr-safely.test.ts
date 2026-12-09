import { expect, test } from "bun:test"
import { createPr } from "#/pr/create-pr"
import { getPr } from "#/pr/get-pr"
import { servePrSafely } from "#/serve/serve-pr-safely"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

test("思わぬ例外も、その PR の error にして返す", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))
  const pr = await getPr({ cwd, prId })

  if (pr === null || pr instanceof Error) {
    throw new Error("PR を作れない")
  }

  // 読むと例外になる PR を渡し、途中で止まる場面を作る
  Object.defineProperty(pr, "sourceBranch", {
    get: () => {
      throw new Error("読めない")
    },
  })

  const served = await servePrSafely({ cwd, remote: "origin", author, pr })

  expect(served).toMatchObject({ prId, ranCheck: false, headSha: null })
  expect(served.error).toContain("見回りの途中で止まった: Error: 読めない")
})
