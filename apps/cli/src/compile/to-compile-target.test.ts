import { expect, test } from "bun:test"
import { toCompileTarget } from "@/compile/to-compile-target"

test("行き先ごとに作るファイルの名前を決め、Windows は .exe を付ける", () => {
  expect(toCompileTarget("bun-darwin-arm64")).toEqual({
    target: "bun-darwin-arm64",
    fileName: "hanko-darwin-arm64",
  })
  expect(toCompileTarget("bun-windows-x64")).toEqual({
    target: "bun-windows-x64",
    fileName: "hanko-windows-x64.exe",
  })
})

test("知らない行き先は Error", () => {
  expect(toCompileTarget("bun-plan9-x64")).toBeInstanceOf(Error)
})
