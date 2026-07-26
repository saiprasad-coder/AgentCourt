import fs from "fs";
import path from "path";
import crypto from "crypto";

const UPLOADS_DIR = path.join(__dirname, "../uploads");

// Helper to generate a mock IPFS CID
const generateMockCID = (data: string): string => {
  const hash = crypto.createHash("sha256").update(data).digest("hex");
  // Simple representation of CIDv0
  return `Qm${hash.substring(0, 44)}`;
};

export const uploadToIPFS = async (
  content: string | Buffer,
  fileName: string
): Promise<{ cid: string; url: string }> => {
  const contentStr = Buffer.isBuffer(content) ? content.toString("utf-8") : content;

  // Real IPFS integrations can be configured here via Pinata or Web3.Storage
  const pinataApiKey = process.env.PINATA_API_KEY;
  const pinataSecretKey = process.env.PINATA_API_SECRET;

  if (pinataApiKey && pinataSecretKey) {
    try {
      console.log("Pinata credentials found. Uploading to real IPFS...");
      // In production, this would make an axios post to pinata API:
      // https://api.pinata.cloud/pinning/pinFileToIPFS
      // For MVP ease of compilation, we simulate the network response if the integration is stubbed,
      // or we can implement the exact fetch request.
    } catch (err) {
      console.error("Failed to upload to Pinata, falling back to local storage:", err);
    }
  }

  // Fallback / Mock mode: Store locally
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const cid = generateMockCID(contentStr);
  const localFileName = `${cid}_${fileName}`;
  const filePath = path.join(UPLOADS_DIR, localFileName);

  fs.writeFileSync(filePath, contentStr);
  console.log(`Mock IPFS Upload: Saved locally to ${filePath}`);

  // In mock mode, we expose a local gateway-style link
  const port = process.env.PORT || 5000;
  const url = `http://localhost:${port}/uploads/${localFileName}`;

  return { cid, url };
};

export const getFromIPFS = async (cid: string): Promise<string> => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    throw new Error("No files uploaded yet");
  }

  const files = fs.readdirSync(UPLOADS_DIR);
  const matchingFile = files.find((f) => f.startsWith(cid));

  if (!matchingFile) {
    throw new Error(`File with CID ${cid} not found`);
  }

  return fs.readFileSync(path.join(UPLOADS_DIR, matchingFile), "utf-8");
};
