import { expect, test } from "bun:test"
import { readRequiredBody } from "@/read-required-body"
import { makeInput } from "@/test/make-input"

test("本文があればそのまま返す", async () => {
  expect(
    await readRequiredBody(makeInput({ cwd: ".", positionals: [], options: { body: "見ます" } })),
  ).toBe("見ます")
})

test("本文が無い・改行だけなら、分かる文の Error", async () => {
  const missing = await readRequiredBody(makeInput({ cwd: ".", positionals: [], options: {} }))
  const blank = await readRequiredBody(
    makeInput({ cwd: ".", positionals: [], options: { bodyFile: "-" } }, "\n\n"),
  )

  expect(missing instanceof Error ? missing.message : null).toBe(
    "--body か --body-file で本文を指定してください",
  )
  expect(blank).toBeInstanceOf(Error)
})
