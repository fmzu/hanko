import { expect, test } from "bun:test"
import { sampleIssue } from "@/test/sample-issue"
import { toShownIssues } from "@/to-shown-issues"

const open = sampleIssue({ id: `ab${"1".repeat(30)}` })
const closed = sampleIssue({ id: `ab${"2".repeat(30)}`, isClosed: true })
const failures = [{ issueId: `ac${"3".repeat(30)}`, error: new Error("壊れている") }]

test("all でなければ開いている Issue だけ出し、短い ID は出さない Issue とも区別できる長さにする", () => {
  const shown = toShownIssues({ issues: [open, closed], failures }, false)

  expect(shown.issues.map((issue) => issue.id)).toEqual([open.id])
  expect(shown.issues[0]?.shortId).toBe("ab11111")
  expect(shown.failures).toEqual([`読めない Issue ${failures[0]?.issueId}: 壊れている`])
})

test("all なら閉じたものも出す", () => {
  expect(toShownIssues({ issues: [open, closed], failures: [] }, true).issues).toHaveLength(2)
})
