import type { HankoEvent, Payload } from "#/event/types"

type Props = {
  lamport: number
  email: string
  payload: Payload
}

/** テスト用の出来事を作る。ID は lamport・メール・中身から決まった値にする */
export function sampleEvent(props: Props): HankoEvent {
  const id = new Bun.CryptoHasher("md5").update(JSON.stringify(props)).digest("hex")

  return {
    v: 1,
    id,
    lamport: props.lamport,
    author: { name: props.email, email: props.email },
    at: `2026-11-30T00:00:0${props.lamport % 10}.000Z`,
    payload: props.payload,
  }
}
