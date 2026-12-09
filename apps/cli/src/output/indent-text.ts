/** 各行の頭に2つの空白を足す。本文の中に、区切りの行（`---` で始まる行）を作らせないため */
export function indentText(text: string): string {
  return text
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n")
}
