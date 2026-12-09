import { z } from "zod"

const commitShaSchema = z.string().regex(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/)

/** コマンドを1つ流した結果。exitCode が null なのは、起動できなかったか時間切れで止めたとき */
export const checkRunSchema = z.object({
  name: z.string(),
  kind: z.enum(["setup", "test", "review"]),
  exitCode: z.number().int().nullable(),
  passed: z.boolean(),
  timedOut: z.boolean(),
  durationMs: z.number().min(0),
  logFile: z.string(),
})

/** PR が触った、確認をすり抜けるのに使えるもの（承認待ちの一覧で目印にする） */
export const checkMarksSchema = z.object({
  touchesTests: z.boolean(),
  touchesCheckConfig: z.boolean(),
  touchesScripts: z.boolean(),
})

/**
 * PR の head 1つに対する確認の結果。自分の PC の serve だけが書き、同期しない。
 * running は流している途中。serve が止まって running のまま残ったものは、次に起動したときに流し直す。
 * error は worktree を作れないなど、確認を流す前に止まったとき（コードのせいではないので、次の見回りで流し直す）。
 * no_config・invalid_config は入れ先に設定が無い・形が違うとき。
 * configTree は流したときの入れ先の `.hanko/` の中身の ID（無ければ null）。入れ先の設定・確認用スクリプトが変わったら流し直す。
 */
export const checkResultSchema = z.object({
  status: z.enum(["running", "passed", "failed", "error", "no_config", "invalid_config"]),
  prId: z.string().regex(/^[0-9a-f]{32}$/),
  headSha: commitShaSchema,
  targetSha: commitShaSchema,
  configTree: commitShaSchema.nullable(),
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
  runs: z.array(checkRunSchema),
  marks: checkMarksSchema.nullable(),
  message: z.string().nullable(),
})
