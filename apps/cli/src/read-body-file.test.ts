import { expect, test } from "bun:test"
import { chmod, mkdtemp, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { readBodyFile } from "@/read-body-file"
import { makeInput } from "@/test/make-input"

test("今いるフォルダから見た場所のファイルを読む", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "hanko-cli-"))

  await writeFile(join(cwd, "body.md"), "# 本文")

  expect(await readBodyFile(makeInput({ cwd, positionals: [], options: {} }), "body.md")).toBe(
    "# 本文",
  )
})

test("- なら標準入力", async () => {
  expect(
    await readBodyFile(makeInput({ cwd: ".", positionals: [], options: {} }, "入力"), "-"),
  ).toBe("入力")
})

test("無いファイルは Error", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "hanko-cli-"))

  expect(
    await readBodyFile(makeInput({ cwd, positionals: [], options: {} }), "missing.md"),
  ).toBeInstanceOf(Error)
})

test("普通のファイルでないもの・大きすぎるファイルは読まない", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "hanko-cli-"))

  await writeFile(join(cwd, "big.md"), "a".repeat(1024 * 1024 + 1))

  expect(await readBodyFile(makeInput({ cwd, positionals: [], options: {} }), ".")).toBeInstanceOf(
    Error,
  )
  expect(
    await readBodyFile(makeInput({ cwd, positionals: [], options: {} }), "big.md"),
  ).toBeInstanceOf(Error)
})

/** 権限で読めないファイルを作れない環境（root・Windows）では、この確かめはできない */
const cannotDenyRead = process.platform === "win32" || process.getuid?.() === 0

test.skipIf(cannotDenyRead)("読む権限の無いファイルは、例外でなく Error を返す", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "hanko-cli-"))

  await writeFile(join(cwd, "secret.md"), "秘密")
  await chmod(join(cwd, "secret.md"), 0o000)

  expect(
    await readBodyFile(makeInput({ cwd, positionals: [], options: {} }), "secret.md"),
  ).toBeInstanceOf(Error)
})
