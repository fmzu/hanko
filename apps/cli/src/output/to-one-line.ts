/** 1行に収める欄（題・ブランチ・名前など）の改行を空白にする。ほかの人が書いた値で行を増やして、偽の行を作らせないため */
export function toOneLine(text: string): string {
  return text.replace(/[\r\n]+/g, " ")
}
