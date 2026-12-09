import { expect, test } from "bun:test"
import { CheckLog } from "@/pr/check-log"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

const props = { repo: "/r", prId: "a1", headSha: "1111", logFile: "0-test.log" }

test("コマンド1つのログを読んで出す", async () => {
  const requests = fakeApi(() => ({ log: "ok 3 件" }))
  const screen = renderWithQuery(<CheckLog {...props} />)

  expect(await screen.findByText("ok 3 件")).toBeTruthy()
  expect(requests[0]).toMatchObject({ path: "/api/prs/log" })
  expect(new URLSearchParams(requests[0]?.search).get("log")).toBe("0-test.log")
})

test("読めなければ理由を出す", async () => {
  fakeApi(() => null)

  const screen = renderWithQuery(<CheckLog {...props} />)

  expect(await screen.findByText("見つからない")).toBeTruthy()
})

test("何も出力しなかったコマンドは、空の箱でなく「出力なし」と出す", async () => {
  fakeApi(() => ({ log: "" }))
  const screen = renderWithQuery(<CheckLog {...props} />)

  expect(await screen.findByText("（出力なし）")).toBeTruthy()
})
