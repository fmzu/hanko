/** 選んだ PR の並び（選んだ順にマージする）。選んでいれば外し、選んでいなければ最後に足す */
export function toggleSelection(
  selected: ReadonlyArray<string>,
  prId: string,
): ReadonlyArray<string> {
  if (selected.includes(prId)) {
    return selected.filter((id) => id !== prId)
  }

  return [...selected, prId]
}
