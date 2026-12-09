/** 見回りの間隔の既定（秒） */
const defaultSeconds = 30

/** `--interval` の秒数を、ミリ秒にして返す。5〜3600 の整数だけ受け付ける（短すぎると置き場に負担がかかる） */
export function parseInterval(text: string | null): number | Error {
  const seconds = text === null ? defaultSeconds : Number(text)

  if (!Number.isInteger(seconds) || seconds < 5 || seconds > 3600) {
    return new Error(`--interval は 5〜3600 の秒数で指定してください: ${text}`)
  }

  return seconds * 1000
}
