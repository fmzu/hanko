import { expect, test } from "bun:test"
import { mkdtemp, utimes, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { reclaimStaleLock } from "#/lock/reclaim-stale-lock"

const makeLock = async (text: string) => {
  const path = join(await mkdtemp(join(tmpdir(), "hanko-lock-")), "merge.lock")

  await writeFile(path, text)

  return path
}

test("中身が古いと判断したときのままなら消し、回収の鍵も片付ける", async () => {
  const path = await makeLock("古い")

  expect(await reclaimStaleLock({ path, staleText: "古い" })).toBe(true)
  expect(await Bun.file(path).exists()).toBe(false)
  expect(await Bun.file(`${path}.reclaim`).exists()).toBe(false)
})

test("ほかが先に取り直して中身が変わっていれば、新しい鍵は消さない", async () => {
  const path = await makeLock("新しい")

  expect(await reclaimStaleLock({ path, staleText: "古い" })).toBe(true)
  expect(await Bun.file(path).text()).toBe("新しい")
})

test("ほかが回収している最中なら何もしない。回収の鍵が古ければ消す", async () => {
  const path = await makeLock("古い")

  await writeFile(`${path}.reclaim`, "")

  expect(await reclaimStaleLock({ path, staleText: "古い" })).toBe(false)
  expect(await Bun.file(path).exists()).toBe(true)
  expect(await Bun.file(`${path}.reclaim`).exists()).toBe(true)

  const old = new Date(Date.now() - 60_000)

  await utimes(`${path}.reclaim`, old, old)

  expect(await reclaimStaleLock({ path, staleText: "古い" })).toBe(false)
  expect(await Bun.file(`${path}.reclaim`).exists()).toBe(false)
  expect(await Bun.file(path).exists()).toBe(true)
})
