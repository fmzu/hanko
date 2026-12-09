/**
 * テストのファイルらしいパスか。`*.test.*`・`*.spec.*` と、test・tests・__tests__・e2e の下のファイル。
 * PR がテストを変えていたら目印を出すため（テストを弱めて通すのを人が気づけるように）。
 */
export function isTestPath(path: string): boolean {
  return /(^|\/)(test|tests|__tests__|e2e)\//.test(path) || /\.(test|spec)\.[^/]+$/.test(path)
}
