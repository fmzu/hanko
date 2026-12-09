import { expect, test } from "bun:test"
import { readModeChange } from "@/diff/read-mode-change"

test("モードが変わっていれば前と後を、変わっていなければ null を返す", () => {
  expect(readModeChange(["diff --git a/x b/x", "old mode 100644", "new mode 100755"])).toEqual({
    old: "100644",
    new: "100755",
  })
  expect(readModeChange(["diff --git a/x b/x", "index 1..2 100644"])).toBeNull()
})
