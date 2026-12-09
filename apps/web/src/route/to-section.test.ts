import { expect, test } from "bun:test"
import { toSection } from "@/route/to-section"

test("一覧も詳細も同じ区切りにする", () => {
  expect(toSection("pr")).toBe("prs")
  expect(toSection("prs")).toBe("prs")
  expect(toSection("issue")).toBe("issues")
})
