/** PR の行の並びから、id → 題名 の表を作る */
export function toTitleMap(
  prs: ReadonlyArray<{ id: string; title: string }>,
): Record<string, string> {
  return Object.fromEntries(prs.map((pr) => [pr.id, pr.title]))
}
