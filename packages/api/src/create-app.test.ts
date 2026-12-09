import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createApp } from "#/create-app"
import { localRequest } from "#/test/local-request"
import { makeApiContext } from "#/test/make-api-context"

test("手元からの要求は通し、ほかの Host・ほかのサイトからの書きこみは 403", async () => {
  const app = createApp(await makeApiContext([]))
  const fromOtherSite = new Request("http://127.0.0.1:7420/api/merges", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://evil.example" },
    body: JSON.stringify({ repo: "/a", prIds: ["x"] }),
  })

  expect((await app.request(localRequest("/api/repos", null))).status).toBe(200)
  expect((await app.request(new Request("http://evil.example:7420/api/repos"))).status).toBe(403)
  expect((await app.request(fromOtherSite)).status).toBe(403)
})

test("API でない場所は、組み立てた画面のファイルを返し、無ければ 404", async () => {
  const indexFile = join(await mkdtemp(join(tmpdir(), "hanko-web-")), "index.html")
  const webFiles = new Map([["/index.html", indexFile]])
  const app = createApp({ ...(await makeApiContext([])), webFiles })

  await Bun.write(indexFile, "<html>hanko</html>")

  const page = await app.request(localRequest("/", null))

  expect(await page.text()).toBe("<html>hanko</html>")
  expect(page.headers.get("content-type")).toContain("text/html")
  expect((await app.request(localRequest("/nothing.js", null))).status).toBe(404)
})
