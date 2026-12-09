import { expect, test } from "bun:test"
import { commands } from "@/commands"
import { usageText } from "@/usage-text"

test("コマンドの名前は1語か2語（findCommand が探す長さ）で、使い方に載っている", () => {
  for (const name of commands.keys()) {
    expect(name.split(" ").length).toBeLessThanOrEqual(2)
    expect(usageText).toContain(`  ${name}`)
  }
})
