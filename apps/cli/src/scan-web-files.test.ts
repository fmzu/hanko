import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { scanWebFiles } from "@/scan-web-files"

test("フォルダの中のファイルを、URL のパス → ファイルのパスにする", async () => {
  const webDist = await mkdtemp(join(tmpdir(), "hanko-web-"))

  await Bun.write(join(webDist, "index.html"), "<html>")
  await Bun.write(join(webDist, "assets", "a.js"), "js")

  expect(await scanWebFiles(webDist)).toEqual(
    new Map([
      ["/index.html", join(webDist, "index.html")],
      ["/assets/a.js", join(webDist, "assets", "a.js")],
    ]),
  )
})

test("index.html が無ければ（まだ組み立てていなければ）空", async () => {
  const webDist = await mkdtemp(join(tmpdir(), "hanko-web-"))

  await Bun.write(join(webDist, "assets", "a.js"), "js")

  expect((await scanWebFiles(webDist)).size).toBe(0)
  expect((await scanWebFiles(join(webDist, "無い"))).size).toBe(0)
})
