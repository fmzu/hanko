import type { GitOutput } from "#/git/types"
import type { PushedTarget } from "#/merge/types"
import { parsePushPorcelain } from "#/sync/parse-push-porcelain"

/**
 * 入れ先へ送った git push の出力を結果にする。入れ先が判定に使った先頭から動いていて弾かれたら "moved"、
 * 置き場のフックが断ったなどそれ以外なら理由つきの Error。
 */
export function toPushedTarget(output: GitOutput, branch: string): PushedTarget | Error {
  if (output.exitCode === 0) {
    return "pushed"
  }

  const reason = parsePushPorcelain(output.stdout)[0]?.reason ?? output.stderr.trim()

  if (/stale info|fetch first|non-fast-forward/.test(reason)) {
    return "moved"
  }

  return new Error(`入れ先 ${branch} に送れない: ${reason}`)
}
