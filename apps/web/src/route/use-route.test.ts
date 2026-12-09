import { expect, test } from "bun:test"
import { act, renderHook } from "@testing-library/react"
import { useRoute } from "@/route/use-route"

test("今の # から場所を読み、# が変わったら読み直す", () => {
  window.location.hash = "#/issues?repo=%2Fa"

  const hook = renderHook(() => useRoute())

  expect(hook.result.current).toEqual({ repo: "/a", view: "issues", id: null })

  act(() => {
    window.location.hash = "#/prs/x?repo=%2Fa"
    window.dispatchEvent(new HashChangeEvent("hashchange"))
  })

  expect(hook.result.current).toEqual({ repo: "/a", view: "pr", id: "x" })
})
