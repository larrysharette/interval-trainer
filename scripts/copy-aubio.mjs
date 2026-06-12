import { copyFileSync, mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const source = join(root, "node_modules", "aubiojs", "build", "aubio.js")
const targetDir = join(root, "public", "wasm")
const target = join(targetDir, "aubio.js")

mkdirSync(targetDir, { recursive: true })
copyFileSync(source, target)

console.log("Copied aubio.js to public/wasm/aubio.js")
