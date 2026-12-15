/** マージを始めたあとに、別の PR を選び直したか（選んでいなければ選び直していない） */
export function isReselected(
  startedPrIds: ReadonlyArray<string>,
  prIds: ReadonlyArray<string>,
): boolean {
  return prIds.length > 0 && prIds.join() !== startedPrIds.join()
}
