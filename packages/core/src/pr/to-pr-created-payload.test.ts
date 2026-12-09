import { expect, test } from "bun:test"
import { toPrCreatedPayload } from "#/pr/to-pr-created-payload"

test("頼まれた題名・本文・ブランチ・Issue に、送った head を添える", () => {
  const request = {
    cwd: "/r",
    remote: "origin",
    author: { name: "A", email: "a@example.com" },
    title: "ログインを直す",
    body: "本文",
    sourceBranch: "fix",
    targetBranch: "main",
    issueId: null,
  }

  expect(toPrCreatedPayload(request, "a".repeat(40))).toEqual({
    kind: "pr.created",
    title: "ログインを直す",
    body: "本文",
    sourceBranch: "fix",
    targetBranch: "main",
    issueId: null,
    headSha: "a".repeat(40),
  })
})
