import { expect, test } from "bun:test"
import { samplePr } from "@hanko/core/test/sample-pr"
import { confirmMerge } from "@/confirm-merge"
import { makeFakeTerminal } from "@/test/make-fake-terminal"

const candidates = [{ pr: samplePr({}), shortId: "abcd", problems: [] }]

test("y と答えたときだけ true。入れる PR を先に出す", () => {
  const fake = makeFakeTerminal(["y"])

  expect(confirmMerge(fake.terminal, candidates)).toBe(true)
  expect(fake.written.join("")).toContain("abcd")
  expect(fake.asked).toEqual(["マージする？ (y/N) "])
})

test("y 以外・空・入力の終わりは false", () => {
  for (const answers of [["n"], [""], ["yes"], ["Y"], []]) {
    expect(confirmMerge(makeFakeTerminal(answers).terminal, candidates)).toBe(false)
  }
})
