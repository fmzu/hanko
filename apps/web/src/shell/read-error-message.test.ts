import { expect, test } from "bun:test"
import { readErrorMessage } from "@/shell/read-error-message"

test("error の文を取り出し、その形でなければ本文のまま", () => {
  expect(readErrorMessage('{"error":"登録していないリポジトリ"}')).toBe("登録していないリポジトリ")
  expect(readErrorMessage("Internal Server Error")).toBe("Internal Server Error")
  expect(readErrorMessage('{"ok":true}')).toBe('{"ok":true}')
})
