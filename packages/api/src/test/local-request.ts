/** テスト用に、手元の画面から送ったのと同じ見出しを付けた要求を作る（body があれば JSON で POST） */
export function localRequest(path: string, body: unknown): Request {
  const url = `http://127.0.0.1:7420${path}`

  if (body === null) {
    return new Request(url)
  }

  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://127.0.0.1:7420" },
    body: JSON.stringify(body),
  })
}
