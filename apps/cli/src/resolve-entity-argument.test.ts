import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { pushHanko } from "@hanko/core/sync/push-hanko"
import { resolveEntityArgument } from "@/resolve-entity-argument"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

const author = { name: "A", email: "a@example.com" }

test("別の clone で作られた Issue も、受け取ってから短い ID で当てる", async () => {
  const clones = await makeSyncedClones()
  const id = String(await createIssue({ cwd: clones.alice, author, title: "題", body: "" }))

  await pushHanko({ cwd: clones.alice, remote: "origin" })

  expect(
    await resolveEntityArgument(
      makeInput({ cwd: clones.bob, positionals: [id.slice(0, 7)], options: {} }),
      "issues",
    ),
  ).toEqual({ id, warnings: [] })
})

test("ID が無ければ、種類の名前を入れた Error", async () => {
  const clones = await makeSyncedClones()
  const resolved = await resolveEntityArgument(
    makeInput({ cwd: clones.alice, positionals: [], options: {} }),
    "prs",
  )

  expect(resolved instanceof Error ? resolved.message : null).toBe("PR の ID を指定してください")
})
