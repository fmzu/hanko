/** 選んだ PR。選んでいれば外し、選んでいなければ足す（マージする順は一覧の並び） */
export function toggleSelection(
  selected: ReadonlyArray<string>,
  prId: string,
): ReadonlyArray<string> {
  if (selected.includes(prId)) {
    return selected.filter((id) => id !== prId)
  }

  return [...selected, prId]
}
