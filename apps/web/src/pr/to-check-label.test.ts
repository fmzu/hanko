import { expect, test } from "bun:test"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { toCheckLabel } from "@/pr/to-check-label"

test("確認の結果を、短い言葉にする", () => {
  expect(toCheckLabel(null)).toBe("まだ")
  expect(toCheckLabel(sampleCheckResult())).toBe("合格")
  expect(toCheckLabel({ ...sampleCheckResult(), status: "failed" })).toBe("不合格")
})
