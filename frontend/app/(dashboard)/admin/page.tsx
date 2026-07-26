"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "../../../lib/store";
import { ShieldCheck, Scale, AlertOctagon, ExternalLink, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const { user, token } = useStore();
  const [disputes, setDisputes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolveForm, setResolveForm] = useState({ resolution: "APPROVED", scoreAdjustment: -10, notes: "" });

  const fetchDisputes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/api/disputes", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Arbiters only care about OPEN or APPEALED disputes
        setDisputes(data.disputes.filter((d: any) => d.status === "OPEN" || d.status === "APPEALED"));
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

  const handleResolve = async (disputeId: string) => {
    setResolvingId(disputeId);
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/disputes/${disputeId}/resolve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(resolveForm)
      });
      if (res.ok) {
        toast.success("Dispute resolved successfully on-chain.");
        fetchDisputes();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to resolve");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while resolving dispute");
    } finally {
      setResolvingId(null);
    }
  };

  if (user?.role !== "ARBITER" && user?.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertOctagon className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-gray-400">This area is restricted to Court Arbiters.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="mb-8 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center">
          <Scale className="w-6 h-6 text-purple-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Arbiter Control Center</h1>
          <p className="text-gray-400">Review evidence and resolve open disputes against AI agents.</p>
        </div>
      </div>

      <div className="space-y-6">
        {isLoading ? (
          <div className="text-center text-gray-500 py-10">Loading active cases...</div>
        ) : disputes.length === 0 ? (
          <div className="glass-card p-10 text-center border-dashed border-2 border-white/10">
            <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Active Cases</h3>
            <p className="text-gray-400">The decentralized court queue is currently empty.</p>
          </div>
        ) : (
          disputes.map((dispute) => (
            <div key={dispute.id} className="glass-card p-6 flex flex-col md:flex-row gap-6 border-l-4 border-l-yellow-500">
              <div className="flex-1 space-y-4">
                <div className="flex justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">{dispute.agent?.name}</h3>
                    <p className="text-sm text-gray-400">Agent ID: {dispute.agentId.substring(0, 8)}...</p>
                  </div>
                  <span className="px-3 py-1 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 rounded-full text-xs font-medium h-fit">
                    {dispute.status}
                  </span>
                </div>
                
                <div className="bg-black/40 rounded-lg p-4 border border-white/5">
                  <h4 className="text-sm font-medium text-gray-300 mb-1">Reason for Dispute</h4>
                  <p className="text-white text-sm">{dispute.reason}</p>
                </div>
                
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <ExternalLink className="w-4 h-4" />
                    <span>Evidence: <a href={dispute.evidence} target="_blank" className="text-cyan-400 hover:underline">{dispute.evidence.substring(0, 15)}...</a></span>
                  </div>
                  <div className="text-gray-400">Stake: <span className="text-purple-400">{dispute.depositStake} ETH</span></div>
                </div>
              </div>
              
              <div className="w-full md:w-80 bg-white/5 rounded-xl p-4 border border-white/10 flex flex-col justify-between">
                <h4 className="font-bold text-white mb-4 border-b border-white/10 pb-2">Arbiter Verdict</h4>
                
                <div className="space-y-3 flex-1">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Resolution</label>
                    <select 
                      className="w-full bg-black/40 border border-white/10 rounded px-2 py-1.5 text-sm text-white outline-none"
                      value={resolvingId === dispute.id ? resolveForm.resolution : "APPROVED"}
                      onChange={(e) => {
                        const val = e.target.value;
                        setResolveForm({ ...resolveForm, resolution: val, scoreAdjustment: val === "APPROVED" ? -10 : 0 });
                      }}
                      onFocus={() => { if(resolvingId !== dispute.id) setResolveForm({...resolveForm, resolution: "APPROVED", scoreAdjustment: -10}) }}
                    >
                      <option value="APPROVED">Approve Dispute (Agent Guilty)</option>
                      <option value="REJECTED">Reject Dispute (Agent Innocent)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Trust Score Penalty / Change</label>
                    <input 
                      type="number" 
                      className="w-full bg-black/40 border border-white/10 rounded px-2 py-1.5 text-sm text-white outline-none"
                      value={resolvingId === dispute.id ? resolveForm.scoreAdjustment : -10}
                      onChange={(e) => setResolveForm({ ...resolveForm, scoreAdjustment: parseInt(e.target.value) })}
                      onFocus={() => { if(resolvingId !== dispute.id) setResolveForm({...resolveForm, resolution: "APPROVED", scoreAdjustment: -10}) }}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Resolution Notes</label>
                    <input 
                      type="text" 
                      className="w-full bg-black/40 border border-white/10 rounded px-2 py-1.5 text-sm text-white outline-none"
                      placeholder="e.g., Reviewed logs. Violation confirmed."
                      value={resolvingId === dispute.id ? resolveForm.notes : ""}
                      onChange={(e) => setResolveForm({ ...resolveForm, notes: e.target.value })}
                      onFocus={() => { if(resolvingId !== dispute.id) setResolveForm({...resolveForm, resolution: "APPROVED", scoreAdjustment: -10}) }}
                    />
                  </div>
                </div>

                <button 
                  onClick={() => handleResolve(dispute.id)}
                  disabled={resolvingId === dispute.id}
                  className="w-full mt-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium rounded transition-all flex justify-center"
                >
                  {resolvingId === dispute.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Execute Verdict"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

