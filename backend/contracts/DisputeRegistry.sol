// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./TrustScore.sol";

contract DisputeRegistry is Ownable {
    enum DisputeStatus { OPEN, APPEALED, RESOLVED_APPROVED, RESOLVED_REJECTED }

    struct Dispute {
        uint256 id;
        uint256 agentId;
        address raisedBy;
        string reason;
        string evidence; // IPFS Hash
        uint256 depositStake;
        DisputeStatus status;
        string appealReason;
        string resolutionNotes;
    }

    TrustScore public trustScoreContract;
    uint256 private _nextDisputeId;
    mapping(uint256 => Dispute) private _disputes;
    
    // Mapping from user/arbiter to permission status
    mapping(address => bool) private _arbiters;

    uint256 public constant MINIMUM_STAKE = 0.01 ether;

    event DisputeRaised(uint256 indexed disputeId, uint256 indexed agentId, address indexed raisedBy, uint256 stake);
    event DisputeAppealed(uint256 indexed disputeId, string reason);
    event DisputeResolved(uint256 indexed disputeId, DisputeStatus status, int256 scoreAdjustment, string notes);
    event ArbiterStatusChanged(address indexed arbiter, bool status);

    constructor(address _trustScoreAddress) Ownable(msg.sender) {
        require(_trustScoreAddress != address(0), "Invalid TrustScore contract address");
        trustScoreContract = TrustScore(_trustScoreAddress);
    }

    modifier onlyArbiter() {
        require(msg.sender == owner() || _arbiters[msg.sender], "Caller is not an authorized arbiter");
        _;
    }

    function setArbiter(address arbiter, bool status) external onlyOwner {
        _arbiters[arbiter] = status;
        emit ArbiterStatusChanged(arbiter, status);
    }

    function raiseDispute(uint256 agentId, string memory reason, string memory evidence) external payable returns (uint256) {
        require(msg.value >= MINIMUM_STAKE, "Stake deposit must meet the minimum requirement");
        require(bytes(reason).length > 0, "Reason cannot be empty");

        _nextDisputeId++;
        uint256 newId = _nextDisputeId;

        _disputes[newId] = Dispute({
            id: newId,
            agentId: agentId,
            raisedBy: msg.sender,
            reason: reason,
            evidence: evidence,
            depositStake: msg.value,
            status: DisputeStatus.OPEN,
            appealReason: "",
            resolutionNotes: ""
        });

        emit DisputeRaised(newId, agentId, msg.sender, msg.value);
        return newId;
    }

    function appealDispute(uint256 disputeId, string memory appealReason) external payable {
        Dispute storage dispute = _disputes[disputeId];
        require(dispute.id != 0, "Dispute does not exist");
        require(dispute.status == DisputeStatus.OPEN, "Can only appeal open disputes");
        require(msg.value >= MINIMUM_STAKE, "Appeal stake required");

        dispute.status = DisputeStatus.APPEALED;
        dispute.appealReason = appealReason;
        dispute.depositStake += msg.value;

        emit DisputeAppealed(disputeId, appealReason);
    }

    function resolveDispute(
        uint256 disputeId,
        uint8 resolution, // 2 = Approved (guilty), 3 = Rejected (innocent)
        int256 scoreAdjustment, // negative for approval (penalize agent), positive or 0 for rejection
        string memory notes
    ) external onlyArbiter {
        Dispute storage dispute = _disputes[disputeId];
        require(dispute.id != 0, "Dispute does not exist");
        require(
            dispute.status == DisputeStatus.OPEN || dispute.status == DisputeStatus.APPEALED,
            "Dispute already resolved"
        );
        require(resolution == 2 || resolution == 3, "Invalid resolution value");

        DisputeStatus finalStatus = DisputeStatus(resolution);
        dispute.status = finalStatus;
        dispute.resolutionNotes = notes;

        // Perform trust score adjustment on-chain
        string memory reasonText = string(abi.encodePacked("Dispute resolution #", uint256ToString(disputeId)));
        trustScoreContract.updateTrustScore(dispute.agentId, scoreAdjustment, reasonText);

        // Stake distribution rules (simplified for MVP):
        // If approved (guilty), the stake goes to the court / owner of dispute contract.
        // If rejected (innocent), stake is returned or distributed.
        // In this MVP, we just transfer the stake back to the arbiter or keep it in the contract.
        payable(msg.sender).transfer(dispute.depositStake);

        emit DisputeResolved(disputeId, finalStatus, scoreAdjustment, notes);
    }

    function getDispute(uint256 disputeId) external view returns (
        uint256 id,
        uint256 agentId,
        address raisedBy,
        string memory reason,
        string memory evidence,
        uint256 depositStake,
        DisputeStatus status,
        string memory appealReason,
        string memory resolutionNotes
    ) {
        Dispute memory dispute = _disputes[disputeId];
        require(dispute.id != 0, "Dispute does not exist");
        return (
            dispute.id,
            dispute.agentId,
            dispute.raisedBy,
            dispute.reason,
            dispute.evidence,
            dispute.depositStake,
            dispute.status,
            dispute.appealReason,
            dispute.resolutionNotes
        );
    }

    // Helper function for converting uint to string
    function uint256ToString(uint256 value) internal pure returns (string memory) {
        if (value == 0) {
            return "0";
        }
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}
