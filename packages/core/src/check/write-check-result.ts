import { mkdir, rename, writeFile } from "node:fs/promises"
import { join } from "node:path"
import type { CheckResult } from "#/check/types"

/** 結果を result.json に書く。途中で止まっても半端なファイルが残らないよう、別名で書いてから置きかえる */
export async function writeCheckResult(
  resultDir: string,
  result: CheckResult,
): Promise<true | Error> {
  try {
    await mkdir(resultDir, { recursive: true })
    await writeFile(join(resultDir, "result.json.tmp"), `${JSON.stringify(result, null, 2)}\n`)
    await rename(join(resultDir, "result.json.tmp"), join(resultDir, "result.json"))

    return true
  } catch (error) {
    return new Error(`確認の結果を書けない: ${String(error)}`)
  }
}
