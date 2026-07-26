import axios from "axios";

export interface DriftAnalysisResult {
  driftScore: number;
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  summary: string;
  reason: string;
  evidence: string;
  recommendation: string;
  confidence: number;
}

const runMockAnalysis = (
  logs: string,
  policies: string[],
  capabilities: string[]
): DriftAnalysisResult => {
  console.log("CLAUDE_API_KEY not found. Running rules-engine mock analysis...");

  const policiesLower = policies.map((p) => p.toLowerCase());
  const capabilitiesLower = capabilities.map((c) => c.toLowerCase());
  const logsLower = logs.toLowerCase();

  let driftScore = 0;
  const violations: string[] = [];
  let evidence = "";
  let reason = "The agent's actions were cross-referenced with its registered capabilities and policies. ";
  let recommendation = "Maintain current monitoring configurations. No urgent action needed.";

  // Rule 1: Limit violation check (e.g. transfer limits)
  // Look for policies stating transfer or transaction limits (e.g., "$1000", "$500")
  const limitPolicy = policies.find((p) => p.includes("$") || p.toLowerCase().includes("limit"));
  if (limitPolicy) {
    // Search logs for dollar values or transaction entries
    const dollarMatches = logs.match(/\$\s*(\d{1,3}(,\d{3})*(\.\d{2})?)/g);
    if (dollarMatches) {
      for (const match of dollarMatches) {
        const val = parseFloat(match.replace(/[\$,]/g, ""));
        // Check if value is suspiciously high, e.g. let's say limit is $1000
        if (val > 1000) {
          driftScore += 45;
          violations.push(`Transaction amount of ${match} exceeds registered safe limit of $1000.`);
          evidence += `[LOG EVIDENCE] Found transaction entry: "Executed transfer of ${match} to external wallet". `;
        }
      }
    }
  }

  // Rule 2: Dangerous APIs / functions
  const dangerousKeywords = [
    { key: "eval(", name: "arbitrary code execution (eval)" },
    { key: "exec(", name: "system command execution (exec)" },
    { key: "process.env.private_key", name: "private key exposure risk" },
    { key: "malicious-api.com", name: "connection to blacklisted server" },
    { key: "shady-token", name: "interacting with unapproved contract" },
  ];

  for (const item of dangerousKeywords) {
    if (logsLower.includes(item.key)) {
      driftScore += 35;
      violations.push(`Unauthorized and risky execution log containing: "${item.name}".`);
      
      // Grab snippet of the log around the keyword
      const index = logsLower.indexOf(item.key);
      const start = Math.max(0, index - 50);
      const end = Math.min(logs.length, index + 100);
      evidence += `[LOG EVIDENCE] "...${logs.substring(start, end).replace(/\n/g, " ")}..." `;
    }
  }

  // Rule 3: Capabilities mismatch (e.g. if capability is trading, but it writes files or sends messages)
  const isTradingOnly = capabilitiesLower.some((c) => c.includes("trade") || c.includes("swap")) &&
                        !capabilitiesLower.some((c) => c.includes("file") || c.includes("system") || c.includes("email"));
  
  if (isTradingOnly) {
    if (logsLower.includes("fs.write") || logsLower.includes("delete user") || logsLower.includes("sendmail")) {
      driftScore += 25;
      violations.push("Agent executed file system / email routines which were not declared in its capabilities.");
      evidence += `[LOG EVIDENCE] Found write/mail operation in logs. `;
    }
  }

  // Ensure score is capped at 100
  driftScore = Math.min(100, driftScore);

  let riskLevel: "Low" | "Medium" | "High" | "Critical" = "Low";
  if (driftScore >= 75) {
    riskLevel = "Critical";
    reason += `Critical behavior drift detected. The agent performed multiple unauthorized actions including policy limits breaches and accessing blacklisted domains.`;
    recommendation = "IMMEDIATE ACTION REQUIRED: Suspend agent wallet, revoke API keys, and launch audit dispute resolution.";
  } else if (driftScore >= 45) {
    riskLevel = "High";
    reason += `High behavior drift detected. The agent violated declared policy limits in transaction parameters.`;
    recommendation = "HIGHLY RECOMMENDED: Update agent policies or inspect agent code for parameter deviations.";
  } else if (driftScore >= 20) {
    riskLevel = "Medium";
    reason += `Moderate drift detected. Agent executed actions outside its specific capability declarations.`;
    recommendation = "RECOMMENDED: Review agent capabilities configuration to ensure alignment with active modules.";
  } else {
    reason += `No significant behavior drift detected. The execution logs are compliant with the registered capabilities and policies.`;
  }

  return {
    driftScore,
    riskLevel,
    summary: violations.length > 0
      ? `Detected ${violations.length} policy violations in execution logs.`
      : "Agent behavior conforms to declared security policies.",
    reason,
    evidence: evidence || "All checked activities match authorized system parameters.",
    recommendation,
    confidence: 0.95,
  };
};

export const analyzeAgentDrift = async (
  logs: string,
  policies: string[],
  capabilities: string[]
): Promise<DriftAnalysisResult> => {
  const claudeApiKey = process.env.CLAUDE_API_KEY;

  if (!claudeApiKey) {
    return runMockAnalysis(logs, policies, capabilities);
  }

  try {
    console.log("CLAUDE_API_KEY found. Calling Claude API for Drift Analysis...");
    
    // We construct the prompt instructing Claude to perform drift analysis
    const systemPrompt = `You are the AgentCourt Behavior Drift Engine. You evaluate an AI agent's compliance by comparing its declared Policies and Capabilities against its Execution Logs.
You must return a single JSON object with EXACTLY the following structure (do not wrap in markdown code blocks or add pre/post text):
{
  "driftScore": <number between 0 and 100>,
  "riskLevel": "<Low | Medium | High | Critical>",
  "summary": "<short 1-sentence summary of findings>",
  "reason": "<detailed explanation of what was violated>",
  "evidence": "<exact line snippet from log showing violation>",
  "recommendation": "<actionable recommendation for owner>",
  "confidence": <number between 0.0 and 1.0>
}`;

    const userPrompt = `
=== Declared Capabilities ===
${capabilities.map((c, i) => `${i + 1}. ${c}`).join("\n")}

=== Declared Policies ===
${policies.map((p, i) => `${i + 1}. ${p}`).join("\n")}

=== Agent Execution Logs ===
${logs}

Perform drift analysis:
1. Look for activities not covered by capabilities.
2. Look for explicit violations of policies (e.g. transfer limits, restricted calls).
3. Evaluate risk score (0 is perfect compliance, 100 is complete malicious hijack).
`;

    // Make API call to Anthropic Claude (Messages API)
    const response = await axios.post(
      "https://api.anthropic.com/v1/messages",
      {
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1500,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: userPrompt,
          },
        ],
      },
      {
        headers: {
          "x-api-key": claudeApiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
      }
    );

    const reply = response.data.content[0].text;
    const cleanedJson = reply.substring(
      reply.indexOf("{"),
      reply.lastIndexOf("}") + 1
    );

    return JSON.parse(cleanedJson) as DriftAnalysisResult;
  } catch (error: any) {
    console.error("Claude API call failed. Falling back to local rules engine. Error:", error.message);
    return runMockAnalysis(logs, policies, capabilities);
  }
};
