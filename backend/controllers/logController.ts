import { Response } from "express";
import prisma from "../config/db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { uploadToIPFS } from "../services/ipfsService";
import { analyzeAgentDrift } from "../services/aiService";

export const uploadExecutionLogs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { agentId } = req.body;
    const file = req.file;

    if (!agentId) {
      return res.status(400).json({ error: "agentId is required" });
    }

    if (!file) {
      return res.status(400).json({ error: "Execution log file is required" });
    }

    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const agent = await prisma.agent.findUnique({ where: { id: agentId } });
    if (!agent) {
      return res.status(404).json({ error: "Agent not found" });
    }

    // Verify ownership
    if (agent.ownerId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Not authorized to upload logs for this agent" });
    }

    // 1. Upload the raw log to IPFS / Local storage
    const logContent = file.buffer.toString("utf-8");
    if (!logContent.trim() || logContent.includes("\u0000")) return res.status(400).json({error: "Upload a non-empty text log"});
    const { cid: ipfsHash, url: ipfsUrl } = await uploadToIPFS(logContent, file.originalname);

    // 2. Parse policies and capabilities
    let policies: string[] = [];
    let capabilities: string[] = [];
    try {
      policies = JSON.parse(agent.policies);
      capabilities = JSON.parse(agent.capabilities);
    } catch (e) {
      policies = agent.policies ? [agent.policies] : [];
      capabilities = agent.capabilities ? [agent.capabilities] : [];
    }

    // 3. Trigger AI Drift Analysis
    const analysisResult = await analyzeAgentDrift(logContent, policies, capabilities);

    // 4. Update the Agent's Drift Score and possibly Trust Score based on findings
    let newStatus = agent.status;
    let trustScorePenalty = 0;

    if (analysisResult.riskLevel === "Critical") {
      newStatus = "SUSPENDED";
      trustScorePenalty = 30; // Severe penalty for critical rogue behavior
    } else if (analysisResult.riskLevel === "High") {
      trustScorePenalty = 15;
    } else if (analysisResult.riskLevel === "Medium") {
      trustScorePenalty = 5;
    }

    const updatedAgent = await prisma.$transaction(async tx => {
    const current = await tx.agent.findUniqueOrThrow({where: {id: agentId}});
    const newTrustScore = Math.max(0, current.trustScore - trustScorePenalty);
    if (current.status === "SUSPENDED" || newStatus === "SUSPENDED") newStatus = "SUSPENDED";
    else newStatus = current.status;

    // Save the execution log record
    await tx.executionLog.create({
      data: {
        agentId,
        logData: JSON.stringify(analysisResult), // Saving analysis summary in logData
        ipfsHash,
      },
    });

    // Update agent state
    const updated = await tx.agent.update({
      where: { id: agentId },
      data: {
        driftScore: analysisResult.driftScore,
        trustScore: newTrustScore,
        status: newStatus,
      },
    });

    // If trust score changed, record history
    if (trustScorePenalty > 0) {
      await tx.trustScoreHistory.create({
        data: {
          agentId,
          score: newTrustScore,
          changeReason: `AI Drift Analysis: ${analysisResult.riskLevel} Risk. ${analysisResult.summary}`,
        },
      });

      // Create a notification for the owner
      await tx.notification.create({
        data: {
          userId: agent.ownerId,
          title: "Agent Behavior Drift Detected",
          message: `Your agent ${agent.name} showed ${analysisResult.riskLevel} risk behavior. Trust score decreased by ${trustScorePenalty}.`,
          type: "DRIFT",
        },
      });
    }

    return updated;
    });
    return res.status(201).json({
      message: "Logs uploaded and analyzed successfully",
      ipfsUrl,
      analysis: analysisResult,
      updatedAgent,
    });
  } catch (error: any) {
    console.error("Upload logs error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAgentLogs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { agentId } = req.params;

    const agent = await prisma.agent.findUnique({ where: { id: agentId } });
    if (!agent) return res.status(404).json({error: "Agent not found"});
    if (agent.ownerId !== req.user?.id && !["ADMIN", "ARBITER"].includes(req.user?.role || "")) return res.status(403).json({error: "Not authorized"});
    const logs = await prisma.executionLog.findMany({
      where: { agentId },
      orderBy: { timestamp: "desc" },
    });

    return res.status(200).json({ logs });
  } catch (error) {
    console.error("Get logs error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
