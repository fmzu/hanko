import { expect, test } from "bun:test"
import { waitForPage } from "@/compile/wait-for-page"
import { findFreePort } from "@/test/find-free-port"

test("待ち受けが遅れて始まっても、始まったら本文を返す", async () => {
  const port = await findFreePort()
  const started = Bun.sleep(500).then(() =>
    Bun.serve({ port, hostname: "127.0.0.1", fetch: () => new Response("動いた") }),
  )
  const page = await waitForPage(`http://127.0.0.1:${port}/`)

  const server = await started

  server.stop(true)

  expect(page).toBe("動いた")
})
