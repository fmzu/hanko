import { makeTempRemote } from "@hanko/core/test/make-temp-remote"
import { cloneTemp } from "@hanko/core/test/clone-temp"

/** テスト用に、置き場1つと、それを clone した2人分の作業場所を作る */
export async function makeSyncedClones(): Promise<{
  remotePath: string
  alice: string
  bob: string
}> {
  const remotePath = await makeTempRemote()
  const alice = await cloneTemp(remotePath, "alice@example.com")
  const bob = await cloneTemp(remotePath, "bob@example.com")

  return { remotePath, alice, bob }
}
