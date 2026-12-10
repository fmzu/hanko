import { expect, test } from "bun:test"
import { readGeneratedFlags } from "#/pr/read-generated-flags"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("ref の .gitattributes を読み、作業中のファイルには左右されない", async () => {
  const cwd = await makeTempRepo()
  await commitFiles(cwd, {
    ".gitattributes": "dist/** linguist-generated\nbun.lock -linguist-generated\n",
    "sub/.gitattributes": "*.gen.ts linguist-generated=true\n",
  })
  await Bun.write(`${cwd}/.gitattributes`, "src/** linguist-generated\n")

  const flags = await readGeneratedFlags({
    cwd,
    ref: "HEAD",
    paths: ["dist/a.js", "bun.lock", "sub/x.gen.ts", "src/app.ts"],
  })

  expect(flags).toEqual({ "dist/a.js": true, "bun.lock": false, "sub/x.gen.ts": true })
})

test("読めないコミットは Error", async () => {
  const cwd = await makeTempRepo()

  expect(await readGeneratedFlags({ cwd, ref: "f".repeat(40), paths: ["a"] })).toBeInstanceOf(Error)
})
