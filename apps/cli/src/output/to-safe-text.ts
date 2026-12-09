/**
 * 端末に出す前に、制御文字（改行とタブ以外）を見える形に置きかえる。
 * Issue の題や本文はほかの人が書いたものなので、端末を操作する文字（エスケープシーケンス）を
 * そのまま出すと、画面を書きかえられたり偽の表示を混ぜられたりするため。
 * 文字の並ぶ向きを変える文字（U+202A〜U+202E・U+2066〜U+2069）も、見えている順と中身の順を食い違わせられるので置きかえる。
 */
export function toSafeText(text: string): string {
  return text.replace(
    /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`,
  )
}
