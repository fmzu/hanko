import { expect, test } from "bun:test"
import { toCheckEnv } from "#/check/to-check-env"
import { toPr } from "#/pr/to-pr"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

test("PR と head・入れ先の SHA を環境変数にする", () => {
  const pr = toPr("p", [
    sampleEvent({ lamport: 1, email: "a@example.com", payload: samplePrCreated() }),
  ])

  expect(pr === null ? null : toCheckEnv(pr, "h", "t")).toEqual({
    HANKO_PR_ID: "p",
    HANKO_HEAD_SHA: "h",
    HANKO_SOURCE_BRANCH: "feature",
    HANKO_TARGET_BRANCH: "main",
    HANKO_TARGET_SHA: "t",
  })
})
