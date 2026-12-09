import { expect, test } from "bun:test"
import { toLineStyle } from "@/diff/to-line-style"

test("足した行は緑で +、消した行は赤で -", () => {
  expect(toLineStyle("add")).toMatchObject({ row: "bg-green-50", mark: "+" })
  expect(toLineStyle("remove")).toMatchObject({ row: "bg-red-50", mark: "-" })
  expect(toLineStyle("context").mark).toBe(" ")
})
