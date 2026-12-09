import { expect, test } from "bun:test"
import { closePr } from "@hanko/core/pr/close-pr"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { readPrRows } from "#/read-pr-rows"

test("開いた PR を、確認の結果と承認できるかつきで並べる。閉じた PR は all のときだけ", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: { "x.txt": "1\n" },
    branches: { a: { "a.txt": "a" }, b: { "b.txt": "b" } },
  })
  const closed = String(repo.prs.get("b")?.id)

  await closePr({ cwd: repo.cwd, prId: closed, author: { name: "A", email: "a@example.com" } })

  const open = await readPrRows({ cwd: repo.cwd, all: false })
  const all = await readPrRows({ cwd: repo.cwd, all: true })

  expect(open instanceof Error ? null : open.prs).toMatchObject([
    { title: "a", approvable: true, problems: [], check: { status: "passed" } },
  ])
  expect(all instanceof Error ? null : all.prs.map((pr) => pr.state).toSorted()).toEqual([
    "closed",
    "open",
  ])
})
