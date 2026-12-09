import { expect, test } from "bun:test"
import { toServingMessage } from "@/output/to-serving-message"

test("画面のファイルがあれば画面の場所、無ければ API の場所と組み立て方", () => {
  const origin = "http://127.0.0.1:7420"

  expect(toServingMessage(origin, new Map([["/index.html", "/x/index.html"]]))).toBe(
    "画面: http://127.0.0.1:7420/",
  )
  expect(toServingMessage(origin, new Map())).toBe(
    "API: http://127.0.0.1:7420/api/（画面はまだ組み立てていない: bun run build）",
  )
})
