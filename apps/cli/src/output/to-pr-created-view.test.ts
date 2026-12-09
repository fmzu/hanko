import { expect, test } from "bun:test"
import { toPrCreatedView } from "@/output/to-pr-created-view"

const pr = { title: "直す", sourceBranch: "feature", targetBranch: "main", issueId: null }

test("JSON に入れる中身と、短い ID・ブランチ・題の1行を作る", () => {
  expect(toPrCreatedView({ prId: "a".repeat(32), shortId: "aaaaaaa", pr })).toEqual({
    data: {
      id: "a".repeat(32),
      shortId: "aaaaaaa",
      sourceBranch: "feature",
      targetBranch: "main",
      issueId: null,
    },
    text: "PR を出した: aaaaaaa feature → main 直す",
  })
})

test("題の制御文字は見える形にして出す", () => {
  const view = toPrCreatedView({
    prId: "a".repeat(32),
    shortId: "aaaaaaa",
    pr: { ...pr, title: "直す\u001b[2J" },
  })

  expect(view.text).toBe("PR を出した: aaaaaaa feature → main 直す\\u001b[2J")
})
