/** URL の # が変わったら知らせてもらう（戻る・進むでも画面が追いつくように）。やめる関数を返す */
export function subscribeHash(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange)

  return () => window.removeEventListener("hashchange", onChange)
}
