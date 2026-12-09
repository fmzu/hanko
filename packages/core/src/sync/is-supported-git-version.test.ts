import { expect, test } from "bun:test"
import { isSupportedGitVersion } from "#/sync/is-supported-git-version"

test("2.38 以上なら使える", () => {
  expect(isSupportedGitVersion({ major: 2, minor: 38 })).toBe(true)
  expect(isSupportedGitVersion({ major: 3, minor: 0 })).toBe(true)
})

test("2.37 以下は使えない", () => {
  expect(isSupportedGitVersion({ major: 2, minor: 37 })).toBe(false)
  expect(isSupportedGitVersion({ major: 1, minor: 99 })).toBe(false)
})
