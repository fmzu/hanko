import { expect, test } from "bun:test"
import { toSuccess } from "@/output/to-success"
import { makeInput } from "@/test/make-input"

const view = { data: { id: "x" }, text: "できた", warnings: ["未送信"] }

test("人が読むときは text を標準出力へ、注意を標準エラーへ", () => {
  expect(
    toSuccess(makeInput({ cwd: ".", positionals: [], options: { json: false } }).options, view),
  ).toEqual({
    exitCode: 0,
    stdout: "できた\n",
    stderr: "注意: 未送信\n",
  })
})

test("--json なら data と注意を1つの JSON にする", () => {
  const result = toSuccess(
    makeInput({ cwd: ".", positionals: [], options: { json: true } }).options,
    view,
  )

  expect(JSON.parse(result.stdout)).toEqual({ ok: true, id: "x", warnings: ["未送信"] })
  expect(result.stderr).toBe("")
})

test("注意の制御文字は、どちらの形でも端末に出さない", () => {
  const unsafe = { data: { title: "\u009b" }, text: "できた", warnings: ["\u001b[2J"] }
  const human = toSuccess(
    makeInput({ cwd: ".", positionals: [], options: { json: false } }).options,
    unsafe,
  )
  const json = toSuccess(
    makeInput({ cwd: ".", positionals: [], options: { json: true } }).options,
    unsafe,
  )

  expect(human.stderr).not.toContain("\u001b")
  expect(json.stdout).not.toMatch(/[\u001b\u009b]/)
})
