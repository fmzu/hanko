import { resolveId } from "@hanko/core/id/resolve-id"
import { listEntityIds } from "@hanko/core/store/list-entity-ids"

type Props = {
  cwd: string
  folder: "issues" | "prs"
  /** URL に書かれた ID。CLI と同じく頭の4文字以上でよい */
  text: string
}

/** 画面から来た ID（短くてもよい）を、手元にある Issue か PR の ID 1つに決める。決められなければ理由つきの Error */
export async function resolveEntityId(props: Props): Promise<string | Error> {
  const ids = await listEntityIds(props.cwd, props.folder)

  if (ids instanceof Error) {
    return ids
  }

  return resolveId(props.text, ids)
}
