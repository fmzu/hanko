import type { FakeHandler, FakeRequest } from "@/test/types"

/**
 * fetch を、にせの API に差しかえる。handler が返した値を JSON で答え、受けた要求を順に残す。
 * 画面が API をどう呼んだか（選んだ順・読み直し）を確かめるのに使う。
 */
export function fakeApi(handler: FakeHandler): ReadonlyArray<FakeRequest> {
  const requests: Array<FakeRequest> = []

  globalThis.fetch = Object.assign(
    async (input: string | URL | Request, init?: RequestInit) => {
      const url = new URL(String(input instanceof Request ? input.url : input), location.href)
      const text = typeof init?.body === "string" ? init.body : ""
      const request = {
        method: init?.method ?? "GET",
        path: url.pathname,
        search: url.search,
        body: text === "" ? null : JSON.parse(text),
      }
      requests.push(request)
      const answer = handler(request)
      if (answer === null) {
        return Response.json({ error: "見つからない" }, { status: 404 })
      }
      return Response.json(answer)
    },
    { preconnect: globalThis.fetch.preconnect },
  )

  return requests
}
