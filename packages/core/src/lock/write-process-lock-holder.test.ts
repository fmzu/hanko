import { expect, test } from "bun:test"
import { hostname, tmpdir } from "node:os"
import { mkdtemp, open } from "node:fs/promises"
import { join } from "node:path"
import { writeProcessLockHolder } from "#/lock/write-process-lock-holder"

test("自分の pid・ホスト名・理由を書いて閉じる", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")
  const handle = await open(path, "wx")

  expect(await writeProcessLockHolder({ handle, path, purpose: "merge" })).toBe(true)
  expect(JSON.parse(await Bun.file(path).text())).toMatchObject({
    pid: process.pid,
    hostname: hostname(),
    purpose: "merge",
  })
})

test("書けなければファイルを消して Error", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")
  const handle = await open(path, "wx")

  await handle.close()

  expect(await writeProcessLockHolder({ handle, path, purpose: "merge" })).toBeInstanceOf(Error)
  expect(await Bun.file(path).exists()).toBe(false)
})
