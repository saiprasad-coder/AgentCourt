// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract TrustScore is Ownable {
    // Mapping from agent ID (registered in AgentRegistry) to their trust score
    mapping(uint256 => int256) private _scores;
    // Authorized entities that can update trust scores (e.g., DisputeRegistry contract)
    mapping(address => bool) private _authorizedUpdaters;

    event TrustUpdated(uint256 indexed agentId, int256 oldScore, int256 newScore, string reason);
    event UpdaterAuthorized(address indexed updater, bool authorized);

    constructor() Ownable(msg.sender) {}

    modifier onlyAuthorized() {
        require(msg.sender == owner() || _authorizedUpdaters[msg.sender], "Caller is not authorized to update scores");
        _;
    }

    function setAuthorizedUpdater(address updater, bool authorized) external onlyOwner {
        _authorizedUpdaters[updater] = authorized;
        emit UpdaterAuthorized(updater, authorized);
    }

    function getTrustScore(uint256 agentId) external view returns (int256) {
        int256 currentScore = _scores[agentId];
        // Default score is 100
        if (currentScore == 0 && _scores[agentId] == 0) {
            return 100;
        }
        return currentScore;
    }

    function updateTrustScore(uint256 agentId, int256 scoreChange, string calldata reason) external onlyAuthorized {
        int256 oldScore = _scores[agentId];
        if (oldScore == 0 && _scores[agentId] == 0) {
            oldScore = 100;
        }

        int256 newScore = oldScore + scoreChange;
        if (newScore > 100) {
            newScore = 100;
        } else if (newScore < 0) {
            newScore = 0;
        }

        _scores[agentId] = newScore;
        emit TrustUpdated(agentId, oldScore, newScore, reason);
    }
}
