import { hostname } from "node:os"
import { expect, test } from "bun:test"
import { mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createProcessLockFile } from "#/lock/create-process-lock-file"

test("作って自分の情報を書く。すでにあれば exists で、中身は変えない", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-test-")), "merge.lock")

  expect(await createProcessLockFile({ path, purpose: "merge" })).toBe(true)
  expect(JSON.parse(await readFile(path, "utf8"))).toMatchObject({
    pid: process.pid,
    hostname: hostname(),
    purpose: "merge",
  })
  expect(await createProcessLockFile({ path, purpose: "patrol" })).toBe("exists")
  expect(JSON.parse(await readFile(path, "utf8"))).toMatchObject({ purpose: "merge" })
})

test("置き場所のフォルダが作れなければ Error", async () => {
  const file = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "file")

  await writeFile(file, "")

  expect(
    await createProcessLockFile({ path: join(file, "hanko", "merge.lock"), purpose: "merge" }),
  ).toBeInstanceOf(Error)
})
