import { expect, test } from "bun:test"
import { samplePr } from "@hanko/core/test/sample-pr"
import { toShownPrs } from "@/to-shown-prs"

const open = samplePr({ id: `ab${"1".repeat(30)}` })
const merged = samplePr({ id: `ab${"2".repeat(30)}`, state: "merged" })
const failures = [{ prId: `ac${"3".repeat(30)}`, error: new Error("壊れている") }]

test("all でなければ開いている PR だけ出し、短い ID は出さない PR とも区別できる長さにする", () => {
  const shown = toShownPrs({ prs: [open, merged], failures }, false)

  expect(shown.prs.map((pr) => pr.id)).toEqual([open.id])
  expect(shown.prs[0]?.shortId).toBe("ab11111")
  expect(shown.failures).toEqual([`読めない PR ${failures[0]?.prId}: 壊れている`])
})

test("all なら閉じた・マージ済みも出す", () => {
  expect(toShownPrs({ prs: [open, merged], failures: [] }, true).prs).toHaveLength(2)
})
