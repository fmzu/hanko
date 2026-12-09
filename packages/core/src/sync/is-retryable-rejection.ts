/**
 * 断られた理由が、受け取ってつなげば送り直せるものか（先に誰かが送っていた）。
 * フックで断られた・置き場の ref がコミットでない、などは送り直しても通らない。
 */
export function isRetryableRejection(reason: string): boolean {
  return /\((fetch first|non-fast-forward)\)/.test(reason)
}
