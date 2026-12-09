import { expect, test } from "bun:test"
import { findFreePort } from "@/test/find-free-port"

test("すぐに待ち受けられる、空いたポートを返す", async () => {
  const port = await findFreePort()
  const server = Bun.serve({ hostname: "127.0.0.1", port, fetch: () => new Response("空いていた") })

  expect(await (await fetch(`http://127.0.0.1:${port}/`)).text()).toBe("空いていた")

  await server.stop(true)
})
