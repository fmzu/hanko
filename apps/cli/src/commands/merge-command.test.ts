import { hostname } from "node:os"
import { rm } from "node:fs/promises"
import { expect, test } from "bun:test"
import { getPr } from "@hanko/core/pr/get-pr"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { writeProcessLockFile } from "@hanko/core/test/write-process-lock-file"
import { mergeCommand } from "@/commands/merge-command"
import { makeFakeTerminal } from "@/test/make-fake-terminal"
import { makeInput } from "@/test/make-input"

const pass = "process.exit(0)"

/** テスト用に、a と b（同じファイルを書いて衝突する）と c の PR のあるリポジトリ */
async function makeRepo() {
  return makeMergeRepo({
    testScript: pass,
    mainFiles: { "x.txt": "1\n" },
    branches: { a: { "x.txt": "a\n" }, b: { "x.txt": "b\n" }, c: { "c.txt": "c" } },
  })
}

test("端末でなければ、何もせず 1 で断る（--json でも同じ）", async () => {
  const repo = await makeRepo()
  const prId = pickPr(repo.prs, "c").id
  const plain = await mergeCommand(makeInput({ cwd: repo.cwd, positionals: [prId], options: {} }))
  const json = await mergeCommand(
    makeInput({ cwd: repo.cwd, positionals: [prId], options: { json: true } }),
  )

  expect(plain.exitCode).toBe(1)
  expect(plain.stderr).toContain("マージは人が端末で打ったときだけできる")
  expect(JSON.parse(json.stdout)).toMatchObject({ ok: false })
  expect(json.exitCode).toBe(1)
  expect(await getPr({ cwd: repo.cwd, prId })).toMatchObject({ state: "open" })
})

test("ID を指定して y と答えると、その PR をマージする", async () => {
  const repo = await makeRepo()
  const pr = pickPr(repo.prs, "c")
  const fake = makeFakeTerminal(["y"])
  const result = await mergeCommand(
    makeInput({ cwd: repo.cwd, positionals: [pr.id.slice(0, 6)], options: {} }, "", fake.terminal),
  )

  expect(result.exitCode).toBe(0)
  expect(fake.written.join("")).toContain("マージした")
  expect(await getPr({ cwd: repo.cwd, prId: pr.id })).toMatchObject({ state: "merged" })
})

test("y 以外ならマージせず、0 で終わる", async () => {
  const repo = await makeRepo()
  const pr = pickPr(repo.prs, "c")

  for (const answers of [["n"], [""], []]) {
    const fake = makeFakeTerminal(answers)
    const result = await mergeCommand(
      makeInput({ cwd: repo.cwd, positionals: [pr.id], options: {} }, "", fake.terminal),
    )

    expect(result.exitCode).toBe(0)
    expect(fake.written.join("")).toContain("やめた")
  }

  expect(await getPr({ cwd: repo.cwd, prId: pr.id })).toMatchObject({ state: "open" })
})

test("ID なしなら、マージできる PR の一覧から番号で選んだものだけをマージする", async () => {
  const repo = await makeRepo()
  const fake = makeFakeTerminal(["1", "y"])
  const result = await mergeCommand(
    makeInput({ cwd: repo.cwd, positionals: [], options: {} }, "", fake.terminal),
  )
  const merged = []

  for (const name of ["a", "b", "c"]) {
    const pr = await getPr({ cwd: repo.cwd, prId: pickPr(repo.prs, name).id })

    merged.push(pr instanceof Error ? null : pr?.state)
  }

  expect(fake.asked[0]).toBe("入れる番号（空白区切り、全部は a）: ")
  expect(result.exitCode).toBe(0)
  expect(merged.filter((state) => state === "merged")).toHaveLength(1)
})

test("空の答えや読めない番号は、マージしない。マージできる PR が無ければそう出して 0", async () => {
  const repo = await makeMergeRepo({
    testScript: pass,
    mainFiles: {},
    branches: { c: { "c.txt": "c" } },
  })
  const empty = makeFakeTerminal([""])
  const invalid = makeFakeTerminal(["9"])
  const none = await makeMergeRepo({ testScript: pass, mainFiles: {}, branches: {} })
  const noneTerminal = makeFakeTerminal([])

  expect(
    (
      await mergeCommand(
        makeInput({ cwd: repo.cwd, positionals: [], options: {} }, "", empty.terminal),
      )
    ).exitCode,
  ).toBe(0)
  expect(
    (
      await mergeCommand(
        makeInput({ cwd: repo.cwd, positionals: [], options: {} }, "", invalid.terminal),
      )
    ).exitCode,
  ).toBe(1)
  expect(
    await mergeCommand(
      makeInput({ cwd: none.cwd, positionals: [], options: {} }, "", noneTerminal.terminal),
    ),
  ).toMatchObject({ exitCode: 0 })
  expect(noneTerminal.written.join("")).toContain("マージできる PR は無い")
  expect(noneTerminal.asked).toEqual([])
  expect(await getPr({ cwd: repo.cwd, prId: pickPr(repo.prs, "c").id })).toMatchObject({
    state: "open",
  })
})

test("指定した順に入れ、衝突で止まれば残りは試さず 1 で終わる", async () => {
  const repo = await makeRepo()
  const ids = ["a", "b", "c"].map((name) => pickPr(repo.prs, name).id)
  const fake = makeFakeTerminal(["y"])
  const result = await mergeCommand(
    makeInput({ cwd: repo.cwd, positionals: ids, options: {} }, "", fake.terminal),
  )
  const output = fake.written.join("")

  expect(result.exitCode).toBe(1)
  expect(output).toContain("マージした")
  expect(output).toContain("止めた")
  expect(output).toContain("試さなかった")
})

test("同じ PR を2回指定したり、知らない ID を指定したら、聞く前に Error", async () => {
  const repo = await makeRepo()
  const id = pickPr(repo.prs, "c").id
  const twice = makeFakeTerminal(["y"])
  const unknown = makeFakeTerminal(["y"])

  expect(
    (
      await mergeCommand(
        makeInput({ cwd: repo.cwd, positionals: [id, id], options: {} }, "", twice.terminal),
      )
    ).exitCode,
  ).toBe(1)
  expect(
    (
      await mergeCommand(
        makeInput({ cwd: repo.cwd, positionals: ["zzzzzz"], options: {} }, "", unknown.terminal),
      )
    ).exitCode,
  ).toBe(1)
  expect(twice.asked).toEqual([])
  expect(unknown.asked).toEqual([])
})

test("見回りが鍵を持っている間は待つ旨を1回出し、空いたらマージする", async () => {
  const repo = await makeRepo()
  const pr = pickPr(repo.prs, "c")
  const path = await writeProcessLockFile(repo.cwd, {
    pid: process.pid,
    hostname: hostname(),
    purpose: "patrol",
    startedAt: "2026-12-16T00:00:00.000Z",
  })
  const fake = makeFakeTerminal(["y"])
  const merging = mergeCommand(
    makeInput({ cwd: repo.cwd, positionals: [pr.id], options: {} }, "", fake.terminal),
  )

  await Bun.sleep(2500)

  expect(fake.written.filter((text) => text.includes("見回りが終わるのを待っている"))).toHaveLength(
    1,
  )
  expect(await getPr({ cwd: repo.cwd, prId: pr.id })).toMatchObject({ state: "open" })

  await rm(path)

  expect((await merging).exitCode).toBe(0)
  expect(await getPr({ cwd: repo.cwd, prId: pr.id })).toMatchObject({ state: "merged" })
})
