import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Only the production environment needs this key. Never commit the file.
const key = process.env.INDEXNOW_KEY;
if (!key) {
  console.log("IndexNow: key not configured; skipping verification file.");
  process.exit(0);
}

if (!/^indexnow-[a-f0-9]{48}$/.test(key)) {
  throw new Error("INDEXNOW_KEY must be indexnow- followed by 48 lowercase hexadecimal characters.");
}

const publicDir = join(process.cwd(), "public");
mkdirSync(publicDir, { recursive: true });
writeFileSync(join(publicDir, key + ".txt"), key, { encoding: "utf8", mode: 0o644 });
console.log("IndexNow: verification file generated.");
