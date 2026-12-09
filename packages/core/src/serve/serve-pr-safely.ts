import type { Author } from "#/event/types"
import type { Pr } from "#/pr/types"
import { servePr } from "#/serve/serve-pr"
import { toServedError } from "#/serve/to-served-error"
import type { ServedPr } from "#/serve/types"

type Props = {
  cwd: string
  remote: string
  author: Author
  pr: Pr
}

/**
 * servePr を呼び、思わぬ例外（ディスクが一杯でログを開けないなど）も、その PR の error にする。
 * 1件の失敗で、ほかの PR の見回りや serve そのものを止めないため。結果は running のまま残り、次の見回りで流し直す。
 */
export async function servePrSafely(props: Props): Promise<ServedPr> {
  try {
    return await servePr(props)
  } catch (error) {
    return toServedError(props.pr.id, null, `見回りの途中で止まった: ${String(error)}`)
  }
}
