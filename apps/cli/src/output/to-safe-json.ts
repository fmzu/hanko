/**
 * 値を JSON にする。JSON.stringify は DEL と C1 の制御文字（U+007F〜U+009F）をそのまま出すので、
 * `\u009b` のような形に置きかえる（JSON として同じ値のまま、端末を操作されないようにするため）。
 */
export function toSafeJson(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(
    /[\u007f-\u009f]/g,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`,
  )
}
