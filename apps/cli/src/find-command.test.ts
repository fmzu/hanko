import { expect, test } from "bun:test"
import { findCommand } from "@/find-command"
import { initCommand } from "@/commands/init-command"
import { issueShowCommand } from "@/commands/issue-show-command"

test("2語のコマンドを見つけ、残りを引数にする", () => {
  const found = findCommand(["issue", "show", "abcd"])

  expect(found?.spec.run).toBe(issueShowCommand)
  expect(found?.rest).toEqual(["abcd"])
})

test("1語のコマンドも見つける", () => {
  expect(findCommand(["init"])?.spec.run).toBe(initCommand)
})

test("知らないコマンドや、言葉が足りないときは null", () => {
  expect(findCommand(["issue"])).toBeNull()
  expect(findCommand(["issue", "foo"])).toBeNull()
  expect(findCommand([])).toBeNull()
})
