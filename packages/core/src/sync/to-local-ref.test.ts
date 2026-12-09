import { expect, test } from "bun:test"
import { toLocalRef } from "#/sync/to-local-ref"

test("受け取り用の ref から手元の ref の名前にする", () => {
  expect(toLocalRef("shared", "refs/hanko-remotes/shared/prs/x")).toBe("refs/hanko/prs/x")
})
