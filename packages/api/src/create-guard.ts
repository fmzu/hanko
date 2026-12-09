import type { MiddlewareHandler } from "hono"
import { checkRequestOrigin } from "#/check-request-origin"

/** 手元の画面からの要求だけ通す門番（checkRequestOrigin）。Host は要求の URL から読む（Bun は Host の見出しから URL を作る）。断るときは 403 */
export function createGuard(port: number): MiddlewareHandler {
  return async (c, next) => {
    const problem = checkRequestOrigin({
      method: c.req.method,
      host: new URL(c.req.url).host,
      origin: c.req.header("origin") ?? null,
      contentType: c.req.header("content-type") ?? null,
      port,
    })

    if (problem !== null) {
      return c.json({ error: problem }, 403)
    }

    await next()
  }
}
