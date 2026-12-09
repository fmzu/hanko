import { listEntityIds } from "#/store/list-entity-ids"

/** 手元にある Issue の ID の一覧（ref の名前が正しい形のものだけ） */
export async function listIssueIds(cwd: string): Promise<ReadonlyArray<string> | Error> {
  return listEntityIds(cwd, "issues")
}
