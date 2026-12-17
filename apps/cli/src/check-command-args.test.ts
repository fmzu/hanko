import { expect, test } from "bun:test"
import { checkCommandArgs } from "@/check-command-args"
import { commands } from "@/commands"
import { makeInput } from "@/test/make-input"

const close = commands.get("issue close")
const create = commands.get("issue create")

test("決まりどおりなら null。--json はどのコマンドでも使える", () => {
  const input = makeInput({
    cwd: ".",
    positionals: [],
    options: { json: true, title: "題", bodyFile: "-" },
  })

  expect(create === undefined ? null : checkCommandArgs(create, [], input.options)).toBeNull()
})

test("使わない指定は、黙って捨てずに断る", () => {
  const input = makeInput({ cwd: ".", positionals: [], options: { body: "重複のため" } })
  const checked = close === undefined ? null : checkCommandArgs(close, ["abcd"], input.options)

  expect(checked instanceof Error ? checked.message : null).toBe(
    "このコマンドでは使えない指定: --body",
  )
})

test("言葉が余っても足りなくても断る", () => {
  const options = makeInput({ cwd: ".", positionals: [], options: {} }).options

  expect(close === undefined ? null : checkCommandArgs(close, ["a", "b"], options)).toBeInstanceOf(
    Error,
  )
  expect(close === undefined ? null : checkCommandArgs(close, [], options)).toBeInstanceOf(Error)
})

test("言葉の数を決めていないコマンド（merge）は、何個でも通る。使わない指定は断る", () => {
  const merge = commands.get("merge")
  const options = makeInput({ cwd: ".", positionals: [], options: {} }).options

  expect(merge === undefined ? null : checkCommandArgs(merge, [], options)).toBeNull()
  expect(merge === undefined ? null : checkCommandArgs(merge, ["aaaa", "bbbb"], options)).toBeNull()
  expect(
    merge === undefined ? null : checkCommandArgs(merge, [], { ...options, all: true }),
  ).toBeInstanceOf(Error)
})
