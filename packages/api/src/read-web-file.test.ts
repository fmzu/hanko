import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { readWebFile } from "#/read-web-file"

test("載っているファイルだけ読み、/ は index.html", async () => {
  const folder = await mkdtemp(join(tmpdir(), "hanko-web-"))
  const page = join(folder, "index.html")
  const script = join(folder, "a.js")

  await Bun.write(page, "<html>")
  await Bun.write(script, "js")
  await Bun.write(join(folder, "secret.txt"), "秘密")

  const webFiles = new Map([
    ["/index.html", page],
    ["/assets/a.js", script],
  ])

  expect(await (await readWebFile(webFiles, "/"))?.text()).toBe("<html>")
  expect(await (await readWebFile(webFiles, "/assets/a.js"))?.text()).toBe("js")
  expect(await readWebFile(webFiles, "/secret.txt")).toBeNull()
  expect(await readWebFile(webFiles, "/assets/../secret.txt")).toBeNull()
  expect(await readWebFile(new Map(), "/")).toBeNull()
})

test("載っていてもファイルが消えていれば null", async () => {
  const folder = await mkdtemp(join(tmpdir(), "hanko-web-"))

  expect(await readWebFile(new Map([["/index.html", join(folder, "無い.html")]]), "/")).toBeNull()
})
