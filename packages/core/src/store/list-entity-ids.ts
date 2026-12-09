import { listRefs } from "#/store/list-refs"
import { isEntityId } from "#/id/is-entity-id"

/** 手元にある Issue か PR の ID の一覧（ref の名前が正しい形のものだけ） */
export async function listEntityIds(
  cwd: string,
  folder: "issues" | "prs",
): Promise<ReadonlyArray<string> | Error> {
  const prefix = `refs/hanko/${folder}/`
  const refs = await listRefs({ cwd, prefix })

  if (refs instanceof Error) {
    return refs
  }

  return Array.from(refs.keys(), (ref) => ref.slice(prefix.length)).filter(isEntityId)
}
