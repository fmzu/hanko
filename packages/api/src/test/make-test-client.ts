import { hc } from "hono/client"
import type { AppType } from "#/create-app"

/** テスト用に、API を型つきで呼ぶ client を作る（手元の画面と同じ Host・Origin で、app を直接呼ぶ） */
export function makeTestClient(app: AppType) {
  return hc<AppType>("http://127.0.0.1:7420", {
    fetch: (input: string | URL | Request, init?: RequestInit) => app.request(input, init),
    headers: { origin: "http://127.0.0.1:7420" },
  })
}
