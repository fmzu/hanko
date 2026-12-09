import { expect, test } from "bun:test"
import { readBody } from "@/read-body"
import { makeInput } from "@/test/make-input"

test("--body の本文をそのまま返す", async () => {
  expect(
    await readBody(makeInput({ cwd: ".", positionals: [], options: { body: "本文\n" } })),
  ).toBe("本文\n")
})

test("どちらも無ければ空", async () => {
  expect(await readBody(makeInput({ cwd: ".", positionals: [], options: {} }))).toBe("")
})

test("両方あれば Error", async () => {
  expect(
    await readBody(makeInput({ cwd: ".", positionals: [], options: { body: "a", bodyFile: "-" } })),
  ).toBeInstanceOf(Error)
})

test("標準入力から読み、終わりの改行だけ除く", async () => {
  expect(
    await readBody(
      makeInput({ cwd: ".", positionals: [], options: { bodyFile: "-" } }, "一\n\n二\n\n"),
    ),
  ).toBe("一\n\n二")
})
