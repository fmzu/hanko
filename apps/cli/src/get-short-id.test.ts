import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { getShortId } from "@/get-short-id"

test("ほかに Issue が無ければ7文字", async () => {
  const cwd = await makeTempRepo()
  const id = String(
    await createIssue({
      cwd,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "",
    }),
  )

  expect(await getShortId({ cwd, folder: "issues", id })).toBe(id.slice(0, 7))
})
