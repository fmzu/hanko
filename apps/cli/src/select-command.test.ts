import { expect, test } from "bun:test"
import { selectCommand } from "@/select-command"
import { issueShowCommand } from "@/commands/issue-show-command"
import { makeInput } from "@/test/make-input"

const options = makeInput({ cwd: ".", positionals: [], options: {} }).options

test("コマンドと残りの言葉を返す", () => {
  const selected = selectCommand(["issue", "show", "abcd"], options)

  expect(selected instanceof Error ? null : selected.spec.run).toBe(issueShowCommand)
  expect(selected instanceof Error ? null : selected.rest).toEqual(["abcd"])
})

test("知らないコマンドや、決まりに合わない言葉の数は Error", () => {
  expect(selectCommand(["issue", "foo"], options)).toBeInstanceOf(Error)
  expect(selectCommand(["issue", "show"], options)).toBeInstanceOf(Error)
})
