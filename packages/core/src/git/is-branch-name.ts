/** 名前のどこにも入ってはいけない文字と並び（制御文字・空白・git の書き方で意味を持つ記号） */
const forbiddenPattern = /[\u0000- \u007f~^:?*[\\]|\.\.|@\{|\/\/|\/\.|\.lock(?:\/|$)/

/**
 * ブランチの名前として受け付けるか（git を呼ばずに決める）。git の ref の名前の決まりに加え、
 * git の引数や書き方で別のものに読みかえられる名前（`-` で始まる、`HEAD`、`@`、`refs/` で始まる）も断る。
 * 置き場から受け取った PR のブランチ名も、手元で打たれた名前も、同じ決まりで確かめるために使う。
 */
export function isBranchName(name: string): boolean {
  if (
    name === "" ||
    name === "HEAD" ||
    name === "@" ||
    name.startsWith("-") ||
    name.startsWith("refs/")
  ) {
    return false
  }

  if (name.startsWith("/") || name.startsWith(".") || name.endsWith("/") || name.endsWith(".")) {
    return false
  }

  return !forbiddenPattern.test(name)
}
