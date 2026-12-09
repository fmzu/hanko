import { expect, test } from "bun:test"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { readTitledDraft } from "@/read-titled-draft"
import { makeInput } from "@/test/make-input"

test("書いた人・題・本文を集める", async () => {
  const cwd = await makeTempRepo()

  expect(
    await readTitledDraft(
      makeInput({ cwd, positionals: [], options: { title: "題", body: "本文" } }),
    ),
  ).toEqual({
    author: { name: "テスト", email: "test@example.com" },
    title: "題",
    body: "本文",
  })
})

test("題が無ければ、標準入力を読む前に Error", async () => {
  const cwd = await makeTempRepo()
  const input = makeInput({ cwd, positionals: [], options: { bodyFile: "-" } })
  const reads: Array<true> = []
  const watched = {
    ...input,
    readStdin: async () => {
      reads.push(true)

      return ""
    },
  }

  expect(await readTitledDraft(watched)).toBeInstanceOf(Error)
  expect(reads).toEqual([])
})
