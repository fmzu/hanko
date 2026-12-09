import { expect, test } from "bun:test"
import { indentText } from "@/output/indent-text"

test("各行を字下げする", () => {
  expect(indentText("一\n--- 偽の区切り")).toBe("  一\n  --- 偽の区切り")
})
