import type { z } from "zod"
import type { checkConfigSchema } from "#/check/check-config-schema"
import type {
  checkMarksSchema,
  checkResultSchema,
  checkRunSchema,
} from "#/check/check-result-schema"

export type CheckConfig = z.infer<typeof checkConfigSchema>

export type CheckRun = z.infer<typeof checkRunSchema>

export type CheckMarks = z.infer<typeof checkMarksSchema>

export type CheckResult = z.infer<typeof checkResultSchema>

/** PR の今の head に対する確認。dir はログの置き場（結果がまだ無くても場所は決まる） */
export type PrCheck = {
  dir: string
  result: CheckResult | null
}

/** 確認を流す前の準備の結果。config が null なら流すものが無く、result はもう終わった結果 */
export type PreparedCheck = {
  resultDir: string
  result: CheckResult
  config: CheckConfig | null
}
