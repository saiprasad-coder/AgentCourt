import "dotenv/config";
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) throw new Error("Set JWT_SECRET to at least 32 characters before starting AgentCourt");
export const JWT_SECRET: string = secret;
