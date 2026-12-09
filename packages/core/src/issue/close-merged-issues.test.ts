import { expect, test } from "bun:test"
import { closeMergedIssues } from "#/issue/close-merged-issues"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { toPr } from "#/pr/to-pr"
import type { Pr } from "#/pr/types"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

/** テスト用の PR（Issue に紐づく） */
function linkedPr(issueId: string, state: Pr["state"]): Pr {
  const pr = toPr("p", [
    sampleEvent({ lamport: 1, email: "a@example.com", payload: samplePrCreated() }),
  ])

  if (pr === null) {
    throw new Error("PR を作れない")
  }

  return { ...pr, issueId, state }
}

test("マージ済みの PR に紐づく、開いた Issue だけ閉じる", async () => {
  const cwd = await makeTempRepo()
  const mergedIssue = String(await createIssue({ cwd, author, title: "a", body: "" }))
  const openIssue = String(await createIssue({ cwd, author, title: "b", body: "" }))
  const prs = [linkedPr(mergedIssue, "merged"), linkedPr(openIssue, "open")]

  expect(await closeMergedIssues({ cwd, author, prs })).toEqual([])
  expect(await getIssue({ cwd, issueId: mergedIssue })).toMatchObject({ isClosed: true })
  expect(await getIssue({ cwd, issueId: openIssue })).toMatchObject({ isClosed: false })
})

test("閉じられなければ注意を返す", async () => {
  expect(
    (await closeMergedIssues({ cwd: "/", author, prs: [linkedPr("a".repeat(32), "merged")] }))[0],
  ).toContain("に紐づく Issue を閉じられない")
})
