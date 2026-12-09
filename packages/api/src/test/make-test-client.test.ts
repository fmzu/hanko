import { expect, test } from "bun:test"
import { createApp } from "#/create-app"
import { makeApiContext } from "#/test/make-api-context"
import { makeTestClient } from "#/test/make-test-client"

test("手元の画面と同じように API を呼べる", async () => {
  const client = makeTestClient(createApp(await makeApiContext([])))

  expect(await (await client.api.repos.$get()).json()).toEqual({ repos: [] })
})
