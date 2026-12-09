import { expect, test } from "bun:test"
import { readNewFallback } from "@/diff/read-new-fallback"

test("消したファイルなら null、それ以外は見出しのパス", () => {
  expect(readNewFallback(["deleted file mode 100644"], "a.png")).toBeNull()
  expect(readNewFallback(["index 1..2"], "a.png")).toBe("a.png")
})
