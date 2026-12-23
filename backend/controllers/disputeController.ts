import { Response } from "express";
import prisma from "../config/db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";


export const raiseDispute = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { agentId, reason, evidenceHash } = req.body;

    if (typeof agentId !== "string" || typeof reason !== "string" || !reason.trim() || typeof evidenceHash !== "string" || !evidenceHash.trim()) {
      return res.status(400).json({ error: "Missing required fields for raising dispute" });
    }

    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const agent = await prisma.agent.findUnique({ where: { id: agentId } });
    if (!agent) {
      return res.status(404).json({ error: "Agent not found" });
    }

    // Local review only, with no payment or external transaction.
    if (agent.ownerId !== req.user.id && !["ADMIN","ARBITER"].includes(req.user.role)) return res.status(403).json({error:"Not authorized"});
    const dispute = await prisma.dispute.create({
      data: {
        agentId,
        raisedById: req.user.id,
        reason,
        evidence: evidenceHash,
        depositStake: "0",
        status: "OPEN",
      },
    });

    // Update agent status
    await prisma.agent.update({
      where: { id: agentId },
      data: { status: agent.status === "SUSPENDED" ? "SUSPENDED" : "UNDER_DISPUTE" },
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
      where: ["ADMIN", "ARBITER"].includes(req.user?.role || "") ? {} : {OR: [{raisedById: req.user!.id}, {agent: {ownerId: req.user!.id}}]},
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

    if (!["APPROVED", "REJECTED"].includes(resolution) || !Number.isInteger(scoreAdjustment) || Math.abs(scoreAdjustment) > 100 || (notes !== undefined && typeof notes !== "string")) {
      return res.status(400).json({ error: "Resolution and scoreAdjustment are required" });
    }

    const dispute = await prisma.dispute.findUnique({
      where: { id },
      include: { agent: true }
    });

    if (!dispute) {
      return res.status(404).json({ error: "Dispute not found" });
    }

    if (!["OPEN", "APPEALED"].includes(dispute.status)) return res.status(409).json({error: "Dispute already resolved"});
    const txHash = null;
    // 2. Update local DB State
    const finalStatus = resolution === "APPROVED" ? "RESOLVED_APPROVED" : "RESOLVED_REJECTED";
    
    await prisma.$transaction(async tx => {
    const claimed = await tx.dispute.updateMany({
      where: { id, status: { in: ["OPEN", "APPEALED"] } },
      data: {
        status: finalStatus,
        arbitrationNotes: notes,
      },
    });

    if (claimed.count !== 1) throw new Error("Dispute already resolved");
    const current = await tx.agent.findUniqueOrThrow({where: {id: dispute.agentId}});
    // 3. Update agent score and status
    const newTrustScore = Math.max(0, Math.min(100, current.trustScore + scoreAdjustment));
    
    await tx.agent.update({
      where: { id: dispute.agentId },
      data: {
        trustScore: newTrustScore,
        status: current.status === "SUSPENDED" ? "SUSPENDED" : (await tx.dispute.count({where: {agentId: dispute.agentId, id: {not: id}, status: {in: ["OPEN", "APPEALED"]}}})) ? "UNDER_DISPUTE" : "ACTIVE",
      },
    });

    // 4. Log Trust History
    await tx.trustScoreHistory.create({
      data: {
        agentId: dispute.agentId,
        score: newTrustScore,
        changeReason: `Dispute resolved (${resolution}). Notes: ${notes}`,
        txHash,
      },
    });

    // 5. Notify the owner
    await tx.notification.create({
      data: {
        userId: dispute.agent.ownerId,
        title: "Dispute Resolved",
        message: `The dispute against your agent ${dispute.agent.name} has been resolved (${resolution}). Trust score changed by ${scoreAdjustment}.`,
        type: "DISPUTE",
      },
    });

    });
    return res.status(200).json({ message: "Dispute resolved in local database", txHash });
  } catch (error: any) {
    if (error.message === "Dispute already resolved") return res.status(409).json({error: error.message});
    console.error("Resolve dispute error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
