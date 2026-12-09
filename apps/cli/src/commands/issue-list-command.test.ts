import { expect, test } from "bun:test"
import { closeIssue } from "@hanko/core/issue/close-issue"
import { createIssue } from "@hanko/core/issue/create-issue"
import { gitText } from "@hanko/core/git/git-text"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { issueListCommand } from "@/commands/issue-list-command"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

const author = { name: "A", email: "a@example.com" }

test("開いている Issue だけ出し、--all で閉じたものも出す", async () => {
  const clones = await makeSyncedClones()
  const closedId = String(
    await createIssue({ cwd: clones.alice, author, title: "閉じた", body: "" }),
  )

  await createIssue({ cwd: clones.alice, author, title: "開いている", body: "" })
  await closeIssue({ cwd: clones.alice, issueId: closedId, author })

  const open = await issueListCommand(
    makeInput({ cwd: clones.alice, positionals: [], options: { json: true } }),
  )
  const all = await issueListCommand(
    makeInput({ cwd: clones.alice, positionals: [], options: { all: true } }),
  )

  expect(JSON.parse(open.stdout).issues.map((issue: { title: string }) => issue.title)).toEqual([
    "開いている",
  ])
  expect(all.stdout).toContain("閉じた")
})

test("Issue が無ければそう出す。--all のときは --all の案内を出さない", async () => {
  const clones = await makeSyncedClones()

  expect(
    (await issueListCommand(makeInput({ cwd: clones.alice, positionals: [], options: {} }))).stdout,
  ).toBe("開いている Issue は無い（--all で閉じたものも出す）\n")
  expect(
    (
      await issueListCommand(
        makeInput({ cwd: clones.alice, positionals: [], options: { all: true } }),
      )
    ).stdout,
  ).toBe("Issue は無い\n")
})

test("置き場が無い・読めない Issue があることは注意に出し、一覧は出す", async () => {
  const cwd = await makeTempRepo()
  await createIssue({ cwd, author, title: "読める", body: "" })
  const emptyTree = await gitText({
    cwd,
    args: ["hash-object", "-t", "tree", "--stdin", "-w"],
    input: "",
  })
  const broken = await gitText({
    cwd,
    args: ["commit-tree", String(emptyTree), "-m", "hanko: x\n\n{}"],
    input: null,
  })

  await gitText({
    cwd,
    args: ["update-ref", `refs/hanko/issues/${"0".repeat(32)}`, String(broken)],
    input: null,
  })

  const result = await issueListCommand(
    makeInput({ cwd, positionals: [], options: { json: true } }),
  )
  const output = JSON.parse(result.stdout)

  expect(output.issues.map((issue: { title: string }) => issue.title)).toEqual(["読める"])
  expect(output.warnings).toHaveLength(2)
})
