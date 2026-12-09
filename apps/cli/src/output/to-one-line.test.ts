import { expect, test } from "bun:test"
import { toOneLine } from "@/output/to-one-line"

test("改行を空白にする", () => {
  expect(toOneLine("一\r\n二\n\n三")).toBe("一 二 三")
})
