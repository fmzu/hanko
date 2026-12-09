import { listEntityIds } from "@hanko/core/store/list-entity-ids"
import { resolveId } from "@hanko/core/id/resolve-id"
import type { EntityFolder } from "@/types"

type Props = {
  cwd: string
  folder: EntityFolder
  text: string
}

/** 打たれた ID（短くてもよい）を、手元にある Issue か PR の ID 1つに決める */
export async function findEntityId(props: Props): Promise<string | Error> {
  const ids = await listEntityIds(props.cwd, props.folder)

  if (ids instanceof Error) {
    return ids
  }

  return resolveId(props.text, ids)
}
