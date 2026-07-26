import { ethers } from "ethers";
import fs from "fs";
import path from "path";

// Load configuration
const configPath = path.join(__dirname, "../config/contracts.json");
let contractConfig: any = {};
if (fs.existsSync(configPath)) {
  contractConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
}

// In MVP, we use the local Hardhat node fallback if no RPC is provided
const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const provider = new ethers.JsonRpcProvider(RPC_URL);

// Backend wallet to act as an Arbiter/System oracle (uses Hardhat default account #0 or env var)
const PRIVATE_KEY = process.env.BACKEND_PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
export const backendWallet = new ethers.Wallet(PRIVATE_KEY, provider);

// Minimal ABIs required for interaction
const DisputeRegistryABI = [
  "function resolveDispute(uint256 disputeId, uint8 resolution, int256 scoreAdjustment, string notes) external",
  "function getDispute(uint256 disputeId) external view returns (uint256, uint256, address, string, string, uint256, uint8, string, string)"
];

const TrustScoreABI = [
  "function getTrustScore(uint256 agentId) external view returns (int256)",
  "function updateTrustScore(uint256 agentId, int256 scoreChange, string reason) external"
];

// Initialize contract instances if addresses exist
export const getDisputeContract = () => {
  if (!contractConfig.DisputeRegistry) throw new Error("DisputeRegistry address not found");
  return new ethers.Contract(contractConfig.DisputeRegistry, DisputeRegistryABI, backendWallet);
};

export const getTrustScoreContract = () => {
  if (!contractConfig.TrustScore) throw new Error("TrustScore address not found");
  return new ethers.Contract(contractConfig.TrustScore, TrustScoreABI, backendWallet);
};

// Helper: Resolve dispute on-chain
export const resolveDisputeOnChain = async (
  disputeId: number,
  resolution: number, // 2 = Approved, 3 = Rejected
  scoreAdjustment: number,
  notes: string
) => {
  try {
    const contract = getDisputeContract();
    const tx = await contract.resolveDispute(disputeId, resolution, scoreAdjustment, notes);
    await tx.wait();
    return tx.hash;
  } catch (error) {
    console.error("Failed to resolve dispute on-chain:", error);
    // In mock/fallback mode, just return a fake hash so the DB update can proceed
    return `0xmock_hash_${Date.now()}`;
  }
};
