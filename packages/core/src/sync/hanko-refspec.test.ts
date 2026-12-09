import { expect, test } from "bun:test"
import { hankoRefspec } from "#/sync/hanko-refspec"

test("受け取り用の ref に入れる refspec（手元の refs/hanko は上書きしない）", () => {
  expect(hankoRefspec("origin")).toBe("+refs/hanko/*:refs/hanko-remotes/origin/*")
})
