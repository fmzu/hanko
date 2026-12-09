import { expect, test } from "bun:test"
import { toggleSelection } from "@/merge/toggle-selection"

test("選んだ順に足し、もう一度選ぶと外す", () => {
  expect(toggleSelection(["a"], "b")).toEqual(["a", "b"])
  expect(toggleSelection(["a", "b", "c"], "b")).toEqual(["a", "c"])
})
