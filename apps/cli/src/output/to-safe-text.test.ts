import { expect, test } from "bun:test"
import { toSafeText } from "@/output/to-safe-text"

test("端末を操作する文字を見える形にする", () => {
  expect(toSafeText("a\u001b[31mb\u0007c\u009bd")).toBe("a\\u001b[31mb\\u0007c\\u009bd")
})

test("文字の並ぶ向きを変える文字も見える形にする", () => {
  expect(toSafeText("a\u202eb\u2066c")).toBe("a\\u202eb\\u2066c")
})

test("改行・タブ・日本語はそのまま", () => {
  expect(toSafeText("一行目\n\t二行目")).toBe("一行目\n\t二行目")
})
