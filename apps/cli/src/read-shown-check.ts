import { readPrCheck } from "@hanko/core/check/read-pr-check"
import type { PrCheck } from "@hanko/core/check/types"
import type { Pr } from "@hanko/core/pr/types"
import { readStaleWarnings } from "@/read-stale-warnings"

type ShownCheck = {
  check: PrCheck | null
  warnings: ReadonlyArray<string>
}

/** 見せるための確認の結果を読む。読めなくても PR は見せたいので、失敗は注意に回す。結果が古ければ（設定が変わった）注意を足す */
export async function readShownCheck(cwd: string, pr: Pr): Promise<ShownCheck> {
  const check = await readPrCheck({ cwd, prId: pr.id, headSha: pr.headSha })

  if (check instanceof Error) {
    return { check: null, warnings: [`確認の結果を読めない: ${check.message}`] }
  }

  return { check, warnings: await readStaleWarnings(cwd, pr, check) }
}
