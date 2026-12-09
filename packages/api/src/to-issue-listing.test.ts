import { expect, test } from "bun:test"
import { toIssueListing } from "#/to-issue-listing"

test("読めなかった Issue を「ID: 理由」の文にする", () => {
  const listing = toIssueListing({
    issues: [],
    failures: [{ issueId: "i1", error: new Error("壊れている") }],
  })

  expect(listing).toEqual({ issues: [], failures: ["i1: 壊れている"] })
})
