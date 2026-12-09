/** git コマンドを1回呼んだ結果 */
export type GitOutput = {
  exitCode: number
  stdout: string
  stderr: string
}
