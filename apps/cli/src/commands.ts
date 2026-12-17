import { initCommand } from "@/commands/init-command"
import { issueCloseCommand } from "@/commands/issue-close-command"
import { issueCommentCommand } from "@/commands/issue-comment-command"
import { issueCreateCommand } from "@/commands/issue-create-command"
import { issueListCommand } from "@/commands/issue-list-command"
import { issueShowCommand } from "@/commands/issue-show-command"
import { mergeCommand } from "@/commands/merge-command"
import { prCloseCommand } from "@/commands/pr-close-command"
import { prCommentCommand } from "@/commands/pr-comment-command"
import { prCreateCommand } from "@/commands/pr-create-command"
import { prListCommand } from "@/commands/pr-list-command"
import { prShowCommand } from "@/commands/pr-show-command"
import { reviewAddCommand } from "@/commands/review-add-command"
import { serveCommand } from "@/commands/serve-command"
import { taskStartCommand } from "@/commands/task-start-command"
import { taskSubmitCommand } from "@/commands/task-submit-command"
import type { CommandSpec } from "@/command-spec-type"

/** コマンドの名前（言葉を空白でつないだもの）と、その決まり */
export const commands: ReadonlyMap<string, CommandSpec> = new Map([
  ["init", { run: initCommand, options: ["remote"], positionals: 0 }],
  [
    "issue create",
    { run: issueCreateCommand, options: ["title", "body", "bodyFile"], positionals: 0 },
  ],
  ["issue list", { run: issueListCommand, options: ["all"], positionals: 0 }],
  ["issue show", { run: issueShowCommand, options: [], positionals: 1 }],
  ["issue comment", { run: issueCommentCommand, options: ["body", "bodyFile"], positionals: 1 }],
  ["issue close", { run: issueCloseCommand, options: [], positionals: 1 }],
  [
    "pr create",
    {
      run: prCreateCommand,
      options: ["title", "body", "bodyFile", "source", "target", "issue"],
      positionals: 0,
    },
  ],
  ["pr list", { run: prListCommand, options: ["all"], positionals: 0 }],
  ["pr show", { run: prShowCommand, options: [], positionals: 1 }],
  ["pr comment", { run: prCommentCommand, options: ["body", "bodyFile"], positionals: 1 }],
  ["pr close", { run: prCloseCommand, options: [], positionals: 1 }],
  [
    "review add",
    { run: reviewAddCommand, options: ["verdict", "body", "bodyFile"], positionals: 1 },
  ],
  [
    "task start",
    {
      run: taskStartCommand,
      options: ["title", "body", "bodyFile", "target"],
      positionals: 0,
    },
  ],
  [
    "task submit",
    { run: taskSubmitCommand, options: ["title", "body", "bodyFile"], positionals: 0 },
  ],
  ["merge", { run: mergeCommand, options: [], positionals: null }],
  ["serve", { run: serveCommand, options: ["interval", "port", "once"], positionals: 0 }],
])
