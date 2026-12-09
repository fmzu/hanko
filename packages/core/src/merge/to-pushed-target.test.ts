import { expect, test } from "bun:test"
import { toPushedTarget } from "#/merge/to-pushed-target"

test("送れた・動いていて弾かれた・それ以外で断られたを分ける", () => {
  const rejected = (reason: string) => ({
    exitCode: 1,
    stdout: `To origin\n!\tabc:refs/heads/main\t[rejected] (${reason})\nDone\n`,
    stderr: "",
  })

  expect(toPushedTarget({ exitCode: 0, stdout: "", stderr: "" }, "main")).toBe("pushed")
  expect(toPushedTarget(rejected("stale info"), "main")).toBe("moved")
  expect(toPushedTarget(rejected("fetch first"), "main")).toBe("moved")
  expect(String(toPushedTarget({ exitCode: 128, stdout: "", stderr: "届かない\n" }, "main"))).toBe(
    "Error: 入れ先 main に送れない: 届かない",
  )
})
