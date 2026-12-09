import type { parseCliValues } from "@/parse-cli-values"
import type { CliOptions } from "@/types"

/** parseArgs が読んだ指定の値を、コマンドに渡す形にする（無い指定は false か null） */
export function toCliOptions(values: ReturnType<typeof parseCliValues>["values"]): CliOptions {
  return {
    json: values.json ?? false,
    title: values.title ?? null,
    body: values.body ?? null,
    bodyFile: values["body-file"] ?? null,
    all: values.all ?? false,
    remote: values.remote ?? null,
    source: values.source ?? null,
    target: values.target ?? null,
    issue: values.issue ?? null,
    verdict: values.verdict ?? null,
    interval: values.interval ?? null,
    port: values.port ?? null,
    once: values.once ?? false,
    help: values.help ?? false,
    version: values.version ?? false,
  }
}
