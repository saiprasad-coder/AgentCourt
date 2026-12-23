"use client";

import React, { useEffect, useState } from "react";
import { Gavel, AlertTriangle, CheckCircle, XCircle, Search, Clock, FileWarning, Loader2 } from "lucide-react";
import { useStore } from "../../../lib/store";
import toast from "react-hot-toast";

export default function DisputesPage() {
  const { token, user } = useStore();
  const [disputes, setDisputes] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [agents, setAgents] = useState<{id:string;name:string}[]>([]);
  const [details, setDetails] = useState<any>(null);
  useEffect(()=>{if(token)fetch("/api/agents",{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.ok?r.json():null).then(d=>{if(d)setAgents(d.agents)}).catch(()=>{});},[token]);
  const [newDispute, setNewDispute] = useState({ agentId: "", reason: "", evidenceHash: "", depositStake: "0" });

  const fetchDisputes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/disputes", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDisputes(data.disputes || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchDisputes();
  }, [token]);

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/disputes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newDispute)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewDispute({ agentId: "", reason: "", evidenceHash: "", depositStake: "0" });
        toast.success("Dispute raised successfully");
        fetchDisputes();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to raise dispute");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while raising dispute");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredDisputes = disputes.filter(d => 
    (d.agent?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.id || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.reason || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "OPEN": return <Clock className="w-4 h-4 text-yellow-400" />;
      case "APPEALED": return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      case "RESOLVED_APPROVED": return <CheckCircle className="w-4 h-4 text-red-500" />; // Approved means Agent is GUILTY
      case "RESOLVED_REJECTED": return <XCircle className="w-4 h-4 text-emerald-500" />; // Rejected means Agent is INNOCENT
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "OPEN": return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
      case "APPEALED": return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      case "RESOLVED_APPROVED": return "bg-red-500/10 text-red-500 border-red-500/20"; // Guilty
      case "RESOLVED_REJECTED": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"; // Innocent
      default: return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Dispute Registry</h1>
          <p className="text-gray-400">Track and manage decentralized investigations against AI Agents.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
        >
          <Gavel className="w-4 h-4" /> Raise Dispute
        </button>
      </div>

      {/* Disputes List */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/5 flex gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
            <input 
              type="text" 
              placeholder="Search disputes by Agent ID or Reason..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-sm">
                <th className="px-6 py-4 font-medium">Dispute ID</th>
                <th className="px-6 py-4 font-medium">Agent Details</th>
                <th className="px-6 py-4 font-medium">Reason</th>
                <th className="px-6 py-4 font-medium">Mode</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Loading disputes...</td></tr>
              ) : filteredDisputes.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No disputes found matching your criteria.</td></tr>
              ) : (
                filteredDisputes.map((dispute) => (
                  <tr key={dispute.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-gray-400 font-mono text-sm">{dispute.id.substring(0, 8)}...</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-white font-medium">{dispute.agent?.name}</span>
                        <span className="text-xs text-gray-500">{dispute.agent?.type}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-300 text-sm line-clamp-1 max-w-xs">{dispute.reason}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-purple-400 font-mono text-sm">Local</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadge(dispute.status)}`}>
                        {getStatusIcon(dispute.status)}
                        {dispute.status.replace("RESOLVED_", "")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {["ARBITER","ADMIN"].includes(user?.role || "") && (dispute.status === "OPEN" || dispute.status === "APPEALED") ? (
                        <a href="/admin" className="text-cyan-400 hover:text-cyan-300 text-sm font-medium">Review &rarr;</a>
                      ) : (
                        <button onClick={()=>setDetails(dispute)} className="text-gray-400 hover:text-white text-sm font-medium">Details</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Raise Dispute Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FileWarning className="w-5 h-5 text-red-500" /> Raise New Dispute
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleRaiseDispute} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Target Agent</label>
                <select required value={newDispute.agentId} onChange={e=>setNewDispute({...newDispute,agentId:e.target.value})} className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white">
                  <option value="">Choose an agent</option>
                  {agents.map(agent=><option key={agent.id} value={agent.id}>{agent.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">Reason for Dispute</label>
                <textarea 
                  required
                  value={newDispute.reason}
                  onChange={(e) => setNewDispute({...newDispute, reason: e.target.value})}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white focus:border-cyan-500/50 outline-none h-20 resize-none"
                  placeholder="e.g. Agent used an unapproved capability"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">Evidence (digest or description)</label>
                <input 
                  type="text" 
                  required
                  value={newDispute.evidenceHash}
                  onChange={(e) => setNewDispute({...newDispute, evidenceHash: e.target.value})}
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white focus:border-cyan-500/50 outline-none"
                  placeholder="Evidence digest or note"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">Review Mode</label>
                <input 
                  type="text" 
                  disabled
                  value="No payment"
                  className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-gray-500 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 mt-1">Local review only. No payment or blockchain transaction.</p>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} disabled={isSubmitting} className="px-4 py-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors shadow-[0_0_10px_rgba(239,68,68,0.2)] disabled:opacity-50 flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isSubmitting ? 'Submitting...' : 'Submit Dispute'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {details && <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"><div role="dialog" aria-label="Dispute details" className="glass-card w-full max-w-lg p-6 bg-[#0B0E14] space-y-3"><h2 className="text-xl font-bold">Dispute details</h2><p className="text-gray-300">{details.reason}</p><p className="break-all text-sm">Evidence · {details.evidence}</p><p>Status · {details.status}</p>{details.arbitrationNotes && <p>Review notes · {details.arbitrationNotes}</p>}<button className="px-4 py-2 bg-cyan-600 rounded" onClick={()=>setDetails(null)}>Close</button></div></div>}
    </div>
  );
}

