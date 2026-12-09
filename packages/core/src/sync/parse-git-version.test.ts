import { expect, test } from "bun:test"
import { parseGitVersion } from "#/sync/parse-git-version"

test("版の数字を取り出す", () => {
  expect(parseGitVersion("git version 2.43.0")).toEqual({ major: 2, minor: 43 })
})

test("Windows や macOS の飾りがあっても読める", () => {
  expect(parseGitVersion("git version 2.45.1.windows.1")).toEqual({ major: 2, minor: 45 })
  expect(parseGitVersion("git version 2.39.5 (Apple Git-154)")).toEqual({ major: 2, minor: 39 })
})

test("読めなければ null", () => {
  expect(parseGitVersion("hanko")).toBeNull()
})
