import { expect, test } from "bun:test"
import { formatTime } from "@/shell/format-time"

test("年月日と時分にする", () => {
  const date = new Date(2026, 11, 2, 9, 5)

  expect(formatTime(date.toISOString())).toBe("2026/12/02 09:05")
})
