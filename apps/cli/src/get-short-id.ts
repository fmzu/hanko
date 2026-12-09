import { listEntityIds } from "@hanko/core/store/list-entity-ids"
import { toShortIds } from "@hanko/core/id/to-short-ids"
import type { EntityFolder } from "@/types"

type Props = {
  cwd: string
  folder: EntityFolder
  id: string
}

/** 手元のほかの Issue（か PR）と区別できる長さの短い ID。一覧が読めなければ頭の7文字 */
export async function getShortId(props: Props): Promise<string> {
  const ids = await listEntityIds(props.cwd, props.folder)

  if (ids instanceof Error) {
    return props.id.slice(0, 7)
  }

  return toShortIds(ids).get(props.id) ?? props.id.slice(0, 7)
}
