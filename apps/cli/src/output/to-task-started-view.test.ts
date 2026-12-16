import { expect, test } from "bun:test"
import { toTaskStartedView } from "@/output/to-task-started-view"

const props = {
  issueId: "a".repeat(32),
  shortId: "aaaaaaa",
  title: "直す\u001b[2J",
  branch: "task/aaaaaaa",
  directory: "/work/repo.worktrees/aaaaaaa",
  targetBranch: "main",
}

test("JSON には ID・ブランチ・作業場所の絶対パス・入れ先を入れる", () => {
  expect(toTaskStartedView(props).data).toEqual({
    id: "a".repeat(32),
    shortId: "aaaaaaa",
    branch: "task/aaaaaaa",
    directory: "/work/repo.worktrees/aaaaaaa",
    targetBranch: "main",
  })
})

test("人向けの文には3つとも入り、題の制御文字は無害にする", () => {
  const text = toTaskStartedView(props).text

  expect(text).toContain("Issue aaaaaaa 直す\\u001b[2J")
  expect(text).toContain("ブランチ: task/aaaaaaa（入れ先 main）")
  expect(text).toContain("作業場所: /work/repo.worktrees/aaaaaaa")
})
