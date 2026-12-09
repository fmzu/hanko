import { expect, test } from "bun:test"
import { join } from "node:path"
import { getReposFile } from "#/registry/get-repos-file"

test("OS と環境変数から設定フォルダを選び、分からなければ Error", () => {
  expect(getReposFile({ env: { XDG_CONFIG_HOME: "/x", HOME: "/h" }, platform: "linux" })).toBe(
    join("/x", "hanko", "repos.json"),
  )
  expect(getReposFile({ env: { HOME: "/h" }, platform: "darwin" })).toBe(
    join("/h", ".config", "hanko", "repos.json"),
  )
  expect(getReposFile({ env: { APPDATA: "C:/a", HOME: "/h" }, platform: "win32" })).toBe(
    join("C:/a", "hanko", "repos.json"),
  )
  expect(getReposFile({ env: {}, platform: "linux" })).toBeInstanceOf(Error)
})
