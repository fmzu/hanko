/**
 * 断られた理由が、受け取ってつなげば送り直せるものか。
 * 先に誰かが送っていた（fetch first・non-fast-forward）か、置き場で同じ ref をほかの送信が書きかえている最中で、
 * ロックが取れなかった（failed to update ref・failed to lock）とき。後者は一瞬で解けるので、少し待てば通る。
 * フックで断られた・置き場の ref がコミットでない、などは送り直しても通らない。
 */
export function isRetryableRejection(reason: string): boolean {
  return /\((fetch first|non-fast-forward|failed to update ref|failed to lock)\)/.test(reason)
}
