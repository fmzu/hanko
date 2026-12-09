import { expect, test } from "bun:test"
import { Hono } from "hono"
import { createGuard } from "#/create-guard"

const app = new Hono()
  .use(createGuard(7420))
  .get("/x", (c) => c.text("読めた"))
  .post("/x", (c) => c.text("書けた"))

test("手元の Host の読む要求は通す", async () => {
  const response = await app.request("http://127.0.0.1:7420/x")

  expect(response.status).toBe(200)
  expect(await response.text()).toBe("読めた")
})

test("ほかの Host は 403 で、理由を JSON で返す", async () => {
  const response = await app.request("http://evil.example:7420/x")

  expect(response.status).toBe(403)
  expect(await response.json()).toEqual({ error: "受けない Host: evil.example:7420" })
})

test("書きこむ要求は、同じ Origin の JSON だけ通す", async () => {
  const json = { "content-type": "application/json" }
  const same = await app.request("http://127.0.0.1:7420/x", {
    method: "POST",
    headers: { ...json, origin: "http://127.0.0.1:7420" },
  })
  const other = await app.request("http://127.0.0.1:7420/x", {
    method: "POST",
    headers: { ...json, origin: "http://evil.example" },
  })

  expect(same.status).toBe(200)
  expect(other.status).toBe(403)
})
