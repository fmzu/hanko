/** 待ち受けるポートの既定 */
const defaultPort = 7420

/** `--port` の番号を読む。1024〜65535 の整数だけ受け付ける（管理者の権限が要る番号を避ける） */
export function parsePort(text: string | null): number | Error {
  const port = text === null ? defaultPort : Number(text)

  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    return new Error(`--port は 1024〜65535 の番号で指定してください: ${text}`)
  }

  return port
}
