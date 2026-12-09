import { expect, test } from "bun:test"
import { isBranchName } from "#/git/is-branch-name"

test("ふつうのブランチの名前を受け付ける", () => {
  for (const name of ["main", "feature/login", "fix-1.2", "日本語"]) {
    expect(isBranchName(name)).toBe(true)
  }
})

test("git の書き方で別のものに読みかわる名前を断る", () => {
  for (const name of [
    "HEAD",
    "@",
    "@{-1}",
    "main~1",
    "main^",
    "a:b",
    "refs/remotes/origin/main",
    "--upload-pack=x",
  ]) {
    expect(isBranchName(name)).toBe(false)
  }
})

test("改行・制御文字・空白・git の ref として正しくない形を断る", () => {
  for (const name of [
    "",
    "a\nb",
    "a\u001bb",
    "a b",
    "a..b",
    "a//b",
    "a/.b",
    ".a",
    "a.",
    "a/",
    "/a",
    "a.lock",
    "a.lock/b",
    "a?",
    "a*",
    "a[b",
    "a\\b",
  ]) {
    expect(isBranchName(name)).toBe(false)
  }
})
