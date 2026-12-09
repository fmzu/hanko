import { listEntityIds } from "#/store/list-entity-ids"

/** 手元にある PR の ID の一覧（ref の名前が正しい形のものだけ） */
export async function listPrIds(cwd: string): Promise<ReadonlyArray<string> | Error> {
  return listEntityIds(cwd, "prs")
}
