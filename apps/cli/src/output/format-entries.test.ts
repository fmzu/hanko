import { expect, test } from "bun:test"
import { formatEntries } from "@/output/format-entries"

const author = { name: "B", email: "b@example.com" }

test("件数の見出しと、各項目の見出し・字下げした本文", () => {
  expect(
    formatEntries("レビュー", [{ author, at: "T", heading: "[approve]", body: "良い\n--- 偽" }]),
  ).toBe("--- レビュー 1 件\n\n--- B <b@example.com>  T  [approve]\n  良い\n  --- 偽")
})

test("本文が空なら（本文なし）", () => {
  expect(formatEntries("コメント", [{ author, at: "T", heading: "", body: "" }])).toContain(
    "--- B <b@example.com>  T\n  （本文なし）",
  )
})

test("名前に改行があっても見出しは1行のまま", () => {
  const text = formatEntries("コメント", [
    { author: { name: "a\n--- 偽", email: "b" }, at: "T", heading: "", body: "x" },
  ])

  expect(text).toContain("--- a --- 偽 <b>  T\n  x")
})
