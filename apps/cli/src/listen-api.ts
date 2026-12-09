import { createApp } from "@hanko/api/create-app"
import type { ApiContext } from "@hanko/api/types"

/** API を 127.0.0.1 だけで待ち受ける（ほかの PC から開けないように）。ポートが使われているなどで待ち受けられなければ Error */
export function listenApi(context: ApiContext): Bun.Server<undefined> | Error {
  try {
    return Bun.serve({ hostname: "127.0.0.1", port: context.port, fetch: createApp(context).fetch })
  } catch (error) {
    return new Error(`127.0.0.1:${context.port} で待ち受けられない: ${String(error)}`)
  }
}
