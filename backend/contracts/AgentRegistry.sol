// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AgentRegistry {
    struct Agent {
        uint256 id;
        string name;
        address owner;
        string erc8004Identity; // ERC-8004 DID or identity hash
        bool active;
    }

    uint256 private _nextAgentId;
    mapping(uint256 => Agent) private _agents;
    mapping(string => uint256) private _erc8004ToAgentId;

    event AgentRegistered(uint256 indexed agentId, string name, address indexed owner, string erc8004Identity);
    event AgentStatusChanged(uint256 indexed agentId, bool active);

    function registerAgent(string memory name, string memory erc8004Identity) external returns (uint256) {
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(erc8004Identity).length > 0, "ERC-8004 identity cannot be empty");
        require(_erc8004ToAgentId[erc8004Identity] == 0, "Agent already registered");

        _nextAgentId++;
        uint256 newId = _nextAgentId;

        _agents[newId] = Agent({
            id: newId,
            name: name,
            owner: msg.sender,
            erc8004Identity: erc8004Identity,
            active: true
        });

        _erc8004ToAgentId[erc8004Identity] = newId;

        emit AgentRegistered(newId, name, msg.sender, erc8004Identity);
        return newId;
    }

    function getAgent(uint256 agentId) external view returns (
        uint256 id,
        string memory name,
        address owner,
        string memory erc8004Identity,
        bool active
    ) {
        Agent memory agent = _agents[agentId];
        require(agent.id != 0, "Agent does not exist");
        return (agent.id, agent.name, agent.owner, agent.erc8004Identity, agent.active);
    }

    function getAgentIdByIdentity(string memory erc8004Identity) external view returns (uint256) {
        uint256 id = _erc8004ToAgentId[erc8004Identity];
        require(id != 0, "Agent identity not found");
        return id;
    }

    function setAgentStatus(uint256 agentId, bool active) external {
        Agent storage agent = _agents[agentId];
        require(agent.id != 0, "Agent does not exist");
        require(agent.owner == msg.sender, "Only owner can change status");
        
        agent.active = active;
        emit AgentStatusChanged(agentId, active);
    }
}
