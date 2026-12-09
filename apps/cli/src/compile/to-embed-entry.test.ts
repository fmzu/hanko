import { expect, test } from "bun:test"
import { toEmbedEntry } from "@/compile/to-embed-entry"

test("画面のファイルを1つずつ埋め込み、URL のパスの表と版を runMain に渡す", () => {
  const entry = toEmbedEntry(["/index.html", "/assets/a.js"], "../../web/dist", "abc1234")

  expect(entry).toContain('import webFile0 from "../../web/dist/index.html" with { type: "file" }')
  expect(entry).toContain('import webFile1 from "../../web/dist/assets/a.js" with { type: "file" }')
  expect(entry).toContain('["/index.html", webFile0],')
  expect(entry).toContain('["/assets/a.js", webFile1],')
  expect(entry).toContain(
    'await runMain({ loadWebFiles: async () => webFiles, version: "abc1234" })',
  )
})

test("パスと版の引用符はエスケープする（ソースを壊さない）", () => {
  const entry = toEmbedEntry(['/a"b.js'], ".", 'v"1')

  expect(entry).toContain('"./a\\"b.js"')
  expect(entry).toContain('version: "v\\"1"')
})
