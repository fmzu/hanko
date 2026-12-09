import { expect, test } from "bun:test"
import { trackingPrefix } from "#/sync/tracking-prefix"

test("ブランチの受け取り先（refs/remotes/）と重ならない", () => {
  expect(trackingPrefix("origin")).toBe("refs/hanko-remotes/origin/")
})
