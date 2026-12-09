import { expect, test } from "bun:test"
import { checkRequestOrigin } from "#/check-request-origin"

const base = {
  method: "GET",
  host: "127.0.0.1:7420",
  origin: null,
  contentType: null,
  port: 7420,
}

test("手元の Host の読む要求は通し、ほかの Host は断る", () => {
  expect(checkRequestOrigin(base)).toBeNull()
  expect(checkRequestOrigin({ ...base, host: "localhost:7420" })).toBeNull()
  expect(checkRequestOrigin({ ...base, host: "evil.example:7420" })).toContain("Host")
  expect(checkRequestOrigin({ ...base, host: null })).toContain("Host")
})

test("書きこむ要求は、同じ Origin で JSON のものだけ通す", () => {
  const post = {
    ...base,
    method: "POST",
    origin: "http://127.0.0.1:7420",
    contentType: "application/json",
  }

  expect(checkRequestOrigin(post)).toBeNull()
  expect(checkRequestOrigin({ ...post, origin: "http://evil.example" })).toContain("Origin")
  expect(checkRequestOrigin({ ...post, origin: null })).toContain("Origin")
  expect(checkRequestOrigin({ ...post, contentType: "text/plain" })).toBe("JSON で送る")
})
