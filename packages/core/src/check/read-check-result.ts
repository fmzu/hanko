import { join } from "node:path"
import { parseJson } from "#/event/parse-json"
import { checkResultSchema } from "#/check/check-result-schema"
import type { CheckResult } from "#/check/types"

/** result.json を読む。まだ無い・読めない・形が違うときは null（流し直せばよいので、区別しない） */
export async function readCheckResult(resultDir: string): Promise<CheckResult | null> {
  const text = await Bun.file(join(resultDir, "result.json"))
    .text()
    .catch(() => null)
  const json = text === null ? null : parseJson(text)

  if (json === null || json instanceof Error) {
    return null
  }

  const parsed = checkResultSchema.safeParse(json.value)

  return parsed.success ? parsed.data : null
}
