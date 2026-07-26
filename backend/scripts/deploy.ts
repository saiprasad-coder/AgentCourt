import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
  console.log("Starting deployment of AgentCourt contracts...");

  // 1. Deploy AgentRegistry
  const AgentRegistry = await ethers.getContractFactory("AgentRegistry");
  const agentRegistry = await AgentRegistry.deploy();
  await agentRegistry.waitForDeployment();
  console.log(`AgentRegistry deployed to: ${agentRegistry.target}`);

  // 2. Deploy TrustScore
  const TrustScore = await ethers.getContractFactory("TrustScore");
  const trustScore = await TrustScore.deploy();
  await trustScore.waitForDeployment();
  console.log(`TrustScore deployed to: ${trustScore.target}`);

  // 3. Deploy DisputeRegistry
  const DisputeRegistry = await ethers.getContractFactory("DisputeRegistry");
  const disputeRegistry = await DisputeRegistry.deploy(trustScore.target);
  await disputeRegistry.waitForDeployment();
  console.log(`DisputeRegistry deployed to: ${disputeRegistry.target}`);

  // 4. Authorize DisputeRegistry in TrustScore
  console.log("Authorizing DisputeRegistry to update TrustScores...");
  const tx = await trustScore.setAuthorizedUpdater(disputeRegistry.target, true);
  await tx.wait();
  console.log("Authorization completed successfully.");

  // 5. Save addresses to configuration file
  const configPath = path.join(__dirname, "../config/contracts.json");
  const configDir = path.dirname(configPath);
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  const deploymentInfo = {
    AgentRegistry: agentRegistry.target,
    TrustScore: trustScore.target,
    DisputeRegistry: disputeRegistry.target,
    network: "hardhat_local",
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(configPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`Saved deployment info to ${configPath}`);

  // Copy ABIs to a shared folder if needed, though they are already in artifacts/contracts
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
