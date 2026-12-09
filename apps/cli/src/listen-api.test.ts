import { expect, test } from "bun:test"
import { makeApiContext } from "@hanko/api/test/make-api-context"
import { listenApi } from "@/listen-api"
import { findFreePort } from "@/test/find-free-port"

test("127.0.0.1 で待ち受け、同じポートで2つ目は Error", async () => {
  const context = { ...(await makeApiContext([])), port: await findFreePort() }
  const server = listenApi(context)

  if (server instanceof Error) {
    throw server
  }

  const response = await fetch(`http://127.0.0.1:${context.port}/api/repos`)

  expect(server.hostname).toBe("127.0.0.1")
  expect(await response.json()).toEqual({ repos: [] })
  expect(listenApi(context)).toBeInstanceOf(Error)

  await server.stop(true)
})
