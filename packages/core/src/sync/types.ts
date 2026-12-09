/** 受け取りの結果。取り込めなかった ref は理由と一緒に残し、他の ref の取り込みは止めない */
export type PullResult = {
  integratedRefs: ReadonlyArray<string>
  failures: ReadonlyArray<{ ref: string; error: Error }>
}

/** 置き場に断られた ref と、その理由 */
export type RejectedRef = {
  ref: string
  reason: string
}

/** 送った結果。断られた ref は、まだ送れていない（手元にだけある）記録として扱う */
export type PushResult = {
  rejectedRefs: ReadonlyArray<RejectedRef>
}
