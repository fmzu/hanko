import { expect, test } from "bun:test"
import { toVersionResult } from "@/to-version-result"
import { makeInput } from "@/test/make-input"

test("作ったときのコミットを出す", () => {
  const input = makeInput({ cwd: ".", positionals: [], options: {} })

  expect(toVersionResult(input.options, "abc1234-dirty").stdout).toBe("hanko abc1234-dirty\n")
})

test("ソースから動かしているときはそう言い、--json では version を null にする", () => {
  const text = makeInput({ cwd: ".", positionals: [], options: {} })
  const json = makeInput({ cwd: ".", positionals: [], options: { json: true } })

  expect(toVersionResult(text.options, null).stdout).toContain("ソースから")
  expect(JSON.parse(toVersionResult(json.options, null).stdout)).toEqual({
    ok: true,
    version: null,
    warnings: [],
  })
})
