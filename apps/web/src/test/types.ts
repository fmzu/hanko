/** にせの API が受けた要求 */
export type FakeRequest = {
  method: string
  path: string
  search: string
  body: unknown
}

/** にせの API の答え方。答えないときは null（404 にする） */
export type FakeHandler = (request: FakeRequest) => unknown
