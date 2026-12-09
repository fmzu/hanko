/**
 * Issue・PR・出来事の ID を作る。
 * 別の PC の AI が同時に作ってもぶつからないように、暗号用の乱数 128 ビットを16進数にする。
 */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}
