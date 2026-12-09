import { expect, test } from "bun:test"
import { issueRef } from "#/issue/issue-ref"

test("Issue の ref は refs/hanko/issues/<ID>", () => {
  expect(issueRef("abc")).toBe("refs/hanko/issues/abc")
})
