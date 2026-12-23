import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
const dir = path.resolve(process.env.EVIDENCE_DIR || "uploads");
export async function uploadToIPFS(content: string | Buffer, _fileName: string) {
  const cid = crypto.createHash("sha256").update(content).digest("hex");
  await fs.mkdir(dir, {recursive: true});
  await fs.writeFile(path.join(dir, cid), content, {mode: 0o600});
  return {cid, url: null};
}
export async function getFromIPFS(cid: string) {
  if (!/^[a-f0-9]{64}$/.test(cid)) throw new Error("Invalid evidence digest");
  return fs.readFile(path.join(dir,cid), "utf8");
}
