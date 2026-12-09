import { expect, test } from "bun:test"
import { makeCheckedRepo } from "@hanko/core/test/make-checked-repo"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { toPrRow } from "#/to-pr-row"

test("理由が無い開いた PR だけ承認できる", async () => {
  const pr = (await makeCheckedRepo({})).pr
  const check = sampleCheckResult()

  expect(toPrRow({ pr, check, problems: [], issueTitle: null })).toMatchObject({
    id: pr.id,
    check,
    approvable: true,
  })
  expect(
    toPrRow({ pr, check, problems: [{ kind: "conflict", message: "衝突" }], issueTitle: null })
      .approvable,
  ).toBe(false)
  expect(
    toPrRow({ pr: { ...pr, state: "merged" }, check, problems: [], issueTitle: null }).approvable,
  ).toBe(false)
})

test("紐づく Issue の題名をそのまま載せる", async () => {
  const pr = (await makeCheckedRepo({})).pr

  expect(toPrRow({ pr, check: null, problems: [], issueTitle: "ログインを直す" }).issueTitle).toBe(
    "ログインを直す",
  )
})
