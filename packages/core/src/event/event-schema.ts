import { z } from "zod"
import { isBranchName } from "#/git/is-branch-name"

/** 出来事を書いた人。git の user.name と user.email から取る */
export const authorSchema = z.object({
  name: z.string(),
  email: z.string(),
})

/** コミットの SHA（SHA-1 は40桁、SHA-256 は64桁） */
const commitShaSchema = z.string().regex(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/)

/**
 * ブランチの名前。置き場から来た名前が後で git の引数や表示に入るので、
 * 手元で打たれた名前と同じ決まり（isBranchName）で確かめる。
 */
const branchNameSchema = z.string().refine(isBranchName, "ブランチの名前として正しくない")

/**
 * 出来事の中身。種類ごとに持つ値が違う。
 * comment.added は Issue と PR の両方で使う。review.added の判定は画面に出すだけで、承認の条件には数えない。
 * pr.merged の targetSha は、hanko がマージしたときはマージのコミット、外でマージされたとき（outside）は
 * PR の head を含んでいるのを見つけた入れ先の先頭。
 */
export const payloadSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("issue.created"), title: z.string().min(1), body: z.string() }),
  z.object({ kind: z.literal("comment.added"), body: z.string().min(1) }),
  z.object({ kind: z.literal("issue.closed") }),
  z.object({
    kind: z.literal("pr.created"),
    title: z.string().min(1),
    body: z.string(),
    sourceBranch: branchNameSchema,
    targetBranch: branchNameSchema,
    issueId: z
      .string()
      .regex(/^[0-9a-f]{32}$/)
      .nullable(),
    headSha: commitShaSchema,
  }),
  z.object({ kind: z.literal("pr.head_moved"), headSha: commitShaSchema }),
  z.object({ kind: z.literal("pr.closed") }),
  z.object({
    kind: z.literal("pr.merged"),
    targetSha: commitShaSchema,
    outside: z.boolean(),
  }),
  z.object({
    kind: z.literal("review.added"),
    verdict: z.enum(["approve", "request_changes", "comment"]),
    body: z.string(),
  }),
])

/**
 * 1件の出来事。1つのコミットに1つ入れる。
 * `v` は形の版。形を変えるときだけ上げ、古い版も読めるようにする。
 * `lamport` は同じ Issue・PR の中での順番で、同時に書かれても全員が同じ順に並べられるようにする。
 */
export const eventSchema = z.object({
  v: z.literal(1),
  id: z.string().regex(/^[0-9a-f]{32}$/),
  lamport: z.number().int().min(1),
  author: authorSchema,
  at: z.iso.datetime(),
  payload: payloadSchema,
})
