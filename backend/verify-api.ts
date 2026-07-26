import fetch from 'node-fetch';

const BASE_URL = 'http://127.0.0.1:5000/api';
let token = '';
let agentId = '';
let disputeId = '';

async function runTests() {
  console.log("Starting Backend API Verification...");

  try {
    // 1. Signup / Login
    const uniqueEmail = `test_${Date.now()}@agentcourt.com`;
    console.log(`\n--- Test 1: User Registration ---`);
    const signupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: uniqueEmail, password: 'password123', role: 'ADMIN' })
    });
    const signupData = await signupRes.json();
    if (!signupRes.ok) throw new Error(signupData.error);
    token = signupData.token;
    console.log("PASS: User signed up and received JWT.");

    // 2. Create Agent
    console.log(`\n--- Test 2: Create Agent ---`);
    const createAgentRes = await fetch(`${BASE_URL}/agents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        name: "Verifier Bot",
        type: "Trading",
        walletAddress: "0x1234567890123456789012345678901234567890",
        erc8004Identity: "did:pkh:eip155:1:0x...",
        capabilities: ["Swap", "Transfer"],
        policies: ["Max 1 ETH"],
        description: "A bot created by the test script"
      })
    });
    const createAgentData = await createAgentRes.json();
    if (!createAgentRes.ok) throw new Error(createAgentData.error);
    agentId = createAgentData.agent.id;
    console.log(`PASS: Agent created with ID ${agentId}`);

    // 3. Read Agents
    console.log(`\n--- Test 3: Read Agents ---`);
    const readAgentRes = await fetch(`${BASE_URL}/agents`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const readAgentData = await readAgentRes.json();
    if (!readAgentRes.ok || !readAgentData.agents) throw new Error("Failed to read agents");
    console.log(`PASS: Fetched ${readAgentData.agents.length} agents from DB.`);

    // 4. Update Agent
    console.log(`\n--- Test 4: Update Agent ---`);
    const updateAgentRes = await fetch(`${BASE_URL}/agents/${agentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name: "Verifier Bot (Updated)" })
    });
    const updateAgentData = await updateAgentRes.json();
    if (!updateAgentRes.ok) throw new Error(updateAgentData.error);
    console.log("PASS: Agent updated successfully.");

    // 5. Create Dispute
    console.log(`\n--- Test 5: Raise Dispute ---`);
    const raiseDisputeRes = await fetch(`${BASE_URL}/disputes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        agentId,
        reason: "Test Dispute",
        evidenceHash: "ipfs://test",
        depositStake: "0.01"
      })
    });
    const raiseDisputeData = await raiseDisputeRes.json();
    if (!raiseDisputeRes.ok) throw new Error(raiseDisputeData.error);
    disputeId = raiseDisputeData.dispute.id;
    console.log(`PASS: Dispute raised with ID ${disputeId}`);

    // 6. Resolve Dispute (Admin)
    console.log(`\n--- Test 6: Resolve Dispute ---`);
    const resolveDisputeRes = await fetch(`${BASE_URL}/disputes/${disputeId}/resolve`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        resolution: "APPROVED",
        scoreAdjustment: -15,
        notes: "Automated resolution"
      })
    });
    const resolveDisputeData = await resolveDisputeRes.json();
    if (!resolveDisputeRes.ok) throw new Error(resolveDisputeData.error);
    console.log("PASS: Dispute resolved. Agent score adjusted.");

    // 7. Delete Agent
    console.log(`\n--- Test 7: Delete Agent ---`);
    const deleteAgentRes = await fetch(`${BASE_URL}/agents/${agentId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!deleteAgentRes.ok) throw new Error(await deleteAgentRes.text());
    console.log("PASS: Agent deleted from DB.");

    console.log("\n✅ ALL BACKEND AND DATABASE TESTS PASSED SUCCESSFULLY!");

  } catch (err: any) {
    console.error("\n❌ TEST FAILED:", err.message);
    process.exit(1);
  }
}

runTests();
