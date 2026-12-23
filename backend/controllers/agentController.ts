import { Response } from "express";
import prisma from "../config/db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export const registerAgent = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, type, walletAddress, capabilities, policies, description, version, erc8004Identity } = req.body;

    if (typeof name !== "string" || !name.trim() || typeof walletAddress !== "string" || typeof erc8004Identity !== "string" || !erc8004Identity.trim() || ![capabilities, policies].every(v => Array.isArray(v) && v.every(x => typeof x === "string"))) {
      return res.status(400).json({ error: "Name, walletAddress, and erc8004Identity are required" });
    }

    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const agent = await prisma.agent.create({
      data: {
        name,
        type: type || "General AI",
        ownerId: req.user.id,
        walletAddress,
        capabilities: JSON.stringify(capabilities || []),
        policies: JSON.stringify(policies || []),
        description: description || "",
        version: version || "1.0.0",
        erc8004Identity,
        trustHistory: { create: { score: 100, changeReason: "Initial agent registration" } },
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: "AGENT_REGISTER",
        details: `Registered agent ${name} (${agent.id})`,
      },
    });

    return res.status(201).json({ message: "Agent registered successfully", agent });
  } catch (error: any) {
    console.error("Register agent error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllAgents = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const agents = await prisma.agent.findMany({
      where: ["ADMIN", "ARBITER"].includes(req.user?.role || "") ? {} : {ownerId: req.user!.id},
      include: {
        owner: { select: { id: true } }
      },
      orderBy: { trustScore: 'desc' }
    });

    return res.status(200).json({ agents });
  } catch (error) {
    console.error("Get all agents error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAgentById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const agent = await prisma.agent.findUnique({
      where: { id },
      include: {
        owner: { select: { email: true } },
        logs: {
          orderBy: { timestamp: 'desc' },
          take: 10
        },
        disputes: {
          orderBy: { createdAt: 'desc' }
        },
        trustHistory: {
          orderBy: { timestamp: 'desc' },
          take: 20
        }
      }
    });

    if (!agent) {
      return res.status(404).json({ error: "Agent not found" });
    }

    if (agent.ownerId !== req.user?.id && !["ADMIN", "ARBITER"].includes(req.user?.role || "")) return res.status(403).json({error: "Not authorized"});
    return res.status(200).json({ agent });
  } catch (error) {
    console.error("Get agent by id error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const updateAgent = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, type, description, capabilities, policies } = req.body;

    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const existing = await prisma.agent.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Agent not found" });
    if (existing.ownerId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Forbidden: Not the owner" });
    }

    if (![capabilities, policies].every(v => v === undefined || (Array.isArray(v) && v.every(x => typeof x === "string")))) return res.status(400).json({error:"Capabilities and policies must be string lists"});
    const updated = await prisma.agent.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(description && { description }),
        ...(capabilities && { capabilities: JSON.stringify(capabilities) }),
        ...(policies && { policies: JSON.stringify(policies) }),
      },
    });

    await prisma.auditLog.create({
      data: { userId: req.user.id, action: "AGENT_UPDATE", details: `Updated agent ${id}` },
    });

    return res.status(200).json({ message: "Agent updated successfully", agent: updated });
  } catch (error) {
    console.error("Update agent error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteAgent = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const existing = await prisma.agent.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Agent not found" });
    if (existing.ownerId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Forbidden: Not the owner" });
    }

    await prisma.agent.delete({ where: { id } });

    await prisma.auditLog.create({
      data: { userId: req.user.id, action: "AGENT_DELETE", details: `Deleted agent ${id}` },
    });

    return res.status(200).json({ message: "Agent deleted successfully" });
  } catch (error) {
    console.error("Delete agent error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
