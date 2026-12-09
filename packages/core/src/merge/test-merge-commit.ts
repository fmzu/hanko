import { buildMergeCommit } from "#/merge/build-merge-commit"
import { readTestConfig } from "#/merge/read-test-config"
import { runMergeTests } from "#/merge/run-merge-tests"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  pr: Pr
  headSha: string
  targetSha: string
}

/**
 * 入れ先と head を合わせたマージのコミットを作り、test の種類の確認を流す。通ればそのコミットを返す。
 * 衝突した・テストが通らないときは理由つきの Error（まだどこにも送っていないので、作ったコミットは捨てるだけでよい）。
 */
export async function testMergeCommit(props: Props): Promise<string | Error> {
  const config = await readTestConfig(props)

  if (config instanceof Error) {
    return config
  }

  const mergeSha = await buildMergeCommit(props)

  if (mergeSha instanceof Error) {
    return mergeSha
  }

  const tested = await runMergeTests({ ...props, mergeSha, config })

  if (tested instanceof Error) {
    return tested
  }

  if (tested.status !== "passed") {
    return new Error(`合わせたあとのテストが通らない: ${tested.status}`)
  }

  return mergeSha
}
