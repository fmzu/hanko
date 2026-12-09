import { expect, test } from "bun:test"
import { toServedError } from "#/serve/to-served-error"

test("失敗の理由を入れ、ほかは何もしなかった形にする", () => {
  expect(toServedError("a", null, "落ちた")).toEqual({
    prId: "a",
    headSha: null,
    headMoved: false,
    result: null,
    ranCheck: false,
    merged: false,
    error: "落ちた",
  })
})
