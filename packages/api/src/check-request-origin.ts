type Props = {
  method: string
  host: string | null
  origin: string | null
  contentType: string | null
  port: number
}

/**
 * 手元の画面からの要求かを確かめ、だめなら理由を返す（よければ null）。ログインが無いので、ほかのサイトから叩かれないようにする。
 * Host は `127.0.0.1:<ポート>` か `localhost:<ポート>` だけ（DNS rebinding 対策）。書きこむ要求は、Origin が同じ所で、
 * Content-Type が JSON のものだけ（ほかのサイトのフォームからの送信や、下見の無い要求を断る）。
 */
export function checkRequestOrigin(props: Props): string | null {
  const hosts = [`127.0.0.1:${props.port}`, `localhost:${props.port}`]

  if (props.host === null || !hosts.includes(props.host)) {
    return `受けない Host: ${props.host}`
  }

  if (props.method === "GET" || props.method === "HEAD") {
    return null
  }

  if (props.origin === null || !hosts.map((host) => `http://${host}`).includes(props.origin)) {
    return `受けない Origin: ${props.origin}`
  }

  return props.contentType?.startsWith("application/json") ? null : "JSON で送る"
}
