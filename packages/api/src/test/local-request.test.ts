import { expect, test } from "bun:test"
import { localRequest } from "#/test/local-request"

test("body が無ければ GET、あれば手元の Origin つきの JSON の POST", () => {
  const get = localRequest("/api/repos", null)
  const post = localRequest("/api/repos", { path: "/a" })

  expect(get.method).toBe("GET")
  expect(new URL(get.url).host).toBe("127.0.0.1:7420")
  expect(post.method).toBe("POST")
  expect(post.headers.get("origin")).toBe("http://127.0.0.1:7420")
})
