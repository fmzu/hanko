import { expect, test } from "bun:test"
import { readOldFallback } from "@/diff/read-old-fallback"

test("足したファイルなら null、それ以外は見出しのパス", () => {
  expect(readOldFallback(["new file mode 100644"], "a.png")).toBeNull()
  expect(readOldFallback(["index 1..2"], "a.png")).toBe("a.png")
})
