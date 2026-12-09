import { expect, test } from "bun:test"
import { cn } from "@/lib/utils"

test("クラスをつなぎ、ぶつかる Tailwind のクラスは後ろを残す", () => {
  expect(cn("p-2", null, "text-sm", "p-4")).toBe("text-sm p-4")
})
