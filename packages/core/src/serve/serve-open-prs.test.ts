import { expect, test } from "bun:test"
import { serveOpenPrs } from "#/serve/serve-open-prs"
import { makeCheckedRepo } from "#/test/make-checked-repo"

const author = { name: "serve", email: "serve@example.com" }

test("開いている PR だけ見回る", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const prs = [
    repo.pr,
    { ...repo.pr, id: "c".repeat(32), state: "closed" as const },
    { ...repo.pr, id: "d".repeat(32), state: "merged" as const },
  ]
  const served = await serveOpenPrs({ cwd: repo.cwd, remote: "origin", author, prs })

  expect(served.map((pr) => pr.prId)).toEqual([repo.pr.id])
})
