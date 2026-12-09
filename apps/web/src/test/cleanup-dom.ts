import { cleanup } from "@testing-library/react"
import { afterEach } from "bun:test"

// register-dom の次に読む（にせのブラウザを置いてから testing-library を読みこむため、別のファイルにしている）。
// テストごとに描いたものを外す。
afterEach(() => {
  cleanup()
})
