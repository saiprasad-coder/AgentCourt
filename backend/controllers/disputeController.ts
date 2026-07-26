import { Response } from "express";
import prisma from "../config/db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { resolveDisputeOnChain } from "../services/web3Service";

export const raiseDispute = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { agentId, reason, evidenceHash, depositStake } = req.body;

    if (!agentId || !reason || !evidenceHash || !depositStake) {
      return res.status(400).json({ error: "Missing required fields for raising dispute" });
    }

    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const agent = await prisma.agent.findUnique({ where: { id: agentId } });
    if (!agent) {
      return res.status(404).json({ error: "Agent not found" });
    }

    // In a real flow, frontend calls the smart contract first, then informs backend.
    // For MVP, we simply record the intent / confirmed state in DB.
    const dispute = await prisma.dispute.create({
      data: {
        agentId,
        raisedById: req.user.id,
        reason,
        evidence: evidenceHash,
        depositStake,
        status: "OPEN",
      },
    });

    // Update agent status
    await prisma.agent.update({
      where: { id: agentId },
      data: { status: "UNDER_DISPUTE" },
    });

    // Create a notification for the agent owner
    await prisma.notification.create({
      data: {
        userId: agent.ownerId,
        title: "Dispute Raised Against Your Agent",
        message: `A dispute has been raised against ${agent.name}. Please review the evidence and respond.`,
        type: "DISPUTE",
      },
    });

    return res.status(201).json({ message: "Dispute raised successfully", dispute });
  } catch (error: any) {
    console.error("Raise dispute error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllDisputes = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const disputes = await prisma.dispute.findMany({
      include: {
        agent: { select: { name: true, type: true } },
        raisedBy: { select: { email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({ disputes });
  } catch (error) {
    console.error("Get disputes error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const resolveDispute = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { resolution, scoreAdjustment, notes } = req.body;
    // resolution: "APPROVED" (Guilty) or "REJECTED" (Innocent)

    if (!resolution || typeof scoreAdjustment !== 'number') {
      return res.status(400).json({ error: "Resolution and scoreAdjustment are required" });
    }

    const dispute = await prisma.dispute.findUnique({
      where: { id },
      include: { agent: true }
    });

    if (!dispute) {
      return res.status(404).json({ error: "Dispute not found" });
    }

    // 1. Process on-chain resolution
    // Convert status to uint8 for contract: 2 = Approved, 3 = Rejected
    const contractResolutionId = resolution === "APPROVED" ? 2 : 3;
    
    // Convert UUID string dispute ID to a mock number for the on-chain call (or use actual tx tracking)
    // For MVP, we'll hash the UUID to a uint256 or just use a dummy ID 1 for testing
    const mockOnchainDisputeId = parseInt(id.replace(/[^0-9]/g, '').substring(0, 8)) || 1; 

    const txHash = await resolveDisputeOnChain(mockOnchainDisputeId, contractResolutionId, scoreAdjustment, notes || "");

    // 2. Update local DB State
    const finalStatus = resolution === "APPROVED" ? "RESOLVED_APPROVED" : "RESOLVED_REJECTED";
    
    await prisma.dispute.update({
      where: { id },
      data: {
        status: finalStatus,
        arbitrationNotes: notes,
      },
    });

    // 3. Update agent score and status
    const newTrustScore = Math.max(0, Math.min(100, dispute.agent.trustScore + scoreAdjustment));
    
    await prisma.agent.update({
      where: { id: dispute.agentId },
      data: {
        trustScore: newTrustScore,
        status: "ACTIVE", // Lift the dispute status
      },
    });

    // 4. Log Trust History
    await prisma.trustScoreHistory.create({
      data: {
        agentId: dispute.agentId,
        score: newTrustScore,
        changeReason: `Dispute resolved (${resolution}). Notes: ${notes}`,
        txHash,
      },
    });

    // 5. Notify the owner
    await prisma.notification.create({
      data: {
        userId: dispute.agent.ownerId,
        title: "Dispute Resolved",
        message: `The dispute against your agent ${dispute.agent.name} has been resolved (${resolution}). Trust score changed by ${scoreAdjustment}.`,
        type: "DISPUTE",
      },
    });

    return res.status(200).json({ message: "Dispute resolved successfully", txHash });
  } catch (error: any) {
    console.error("Resolve dispute error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
