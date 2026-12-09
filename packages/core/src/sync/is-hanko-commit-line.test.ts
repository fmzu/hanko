import { expect, test } from "bun:test"
import { isHankoCommitLine } from "#/sync/is-hanko-commit-line"

const empty = "4b825dc642cb6eb9a060e54bf8d69288fbee4904"

test("木が空で、親が2つまでなら記録のコミット", () => {
  expect(isHankoCommitLine(`${empty} `, empty)).toBe(true)
  expect(isHankoCommitLine(`${empty} aaa`, empty)).toBe(true)
  expect(isHankoCommitLine(`${empty} aaa bbb`, empty)).toBe(true)
})

test("ファイルがある、または親が3つ以上なら記録のコミットではない", () => {
  expect(isHankoCommitLine("ccc aaa", empty)).toBe(false)
  expect(isHankoCommitLine(`${empty} aaa bbb ccc`, empty)).toBe(false)
})
