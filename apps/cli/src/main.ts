#!/usr/bin/env bun
import { loadBuiltWebFiles } from "@/load-built-web-files"
import { runMain } from "@/run-main"

await runMain({ loadWebFiles: loadBuiltWebFiles, version: null })
