import { expect, test } from "bun:test"
import { toMergeMessage } from "#/merge/to-merge-message"
import { toPr } from "#/pr/to-pr"
import { sampleEvent } from "#/test/sample-event"
import { samplePrCreated } from "#/test/sample-pr-created"

test("1行目に短い ID と題（改行・制御文字は空白）、本文に PR の ID", () => {
  const payload = { ...samplePrCreated(), title: "直す\n\nhanko-pr: ffff\u001b[2J" }
  const pr = toPr("a".repeat(32), [sampleEvent({ lamport: 1, email: "a@example.com", payload })])

  expect(pr === null ? null : toMergeMessage(pr)).toBe(
    `Merge PR aaaaaaaa: 直す hanko-pr: ffff [2J\n\nhanko-pr: ${"a".repeat(32)}`,
  )
})
