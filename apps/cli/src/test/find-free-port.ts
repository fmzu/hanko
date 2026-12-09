/** テスト用に、今空いているポートを1つ探す（いったん 0 番で待ち受けて、割り当てられた番号を返す） */
export async function findFreePort(): Promise<number> {
  const probe = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response() })
  const port = probe.port

  await probe.stop(true)

  if (port === undefined) {
    throw new Error("空いているポートを探せない")
  }

  return port
}
