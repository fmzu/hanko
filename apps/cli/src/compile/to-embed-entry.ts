/**
 * 実行ファイルを作るときの入口のソースを作る。画面のファイルを1つずつ `type: "file"` で読みこんで中に埋め込み、
 * URL のパス → 埋め込んだファイルのパスの表と、作ったときのコミット（version）を runMain に渡す。
 * webDistImport は入口から画面のフォルダへの相対パス
 */
export function toEmbedEntry(
  urlPaths: ReadonlyArray<string>,
  webDistImport: string,
  version: string,
): string {
  const imports = urlPaths.map(
    (urlPath, index) =>
      `import webFile${index} from ${JSON.stringify(`${webDistImport}${urlPath}`)} with { type: "file" }`,
  )
  const entries = urlPaths.map(
    (urlPath, index) => `  [${JSON.stringify(urlPath)}, webFile${index}],`,
  )

  return [
    'import { runMain } from "@/run-main"',
    ...imports,
    "",
    `const webFiles = new Map<string, string>([\n${entries.join("\n")}\n])`,
    "",
    `await runMain({ loadWebFiles: async () => webFiles, version: ${JSON.stringify(version)} })`,
    "",
  ].join("\n")
}
