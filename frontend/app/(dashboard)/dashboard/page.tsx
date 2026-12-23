"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ShieldAlert, AlertTriangle, TrendingUp, Bot, ExternalLink, RefreshCw } from "lucide-react";
import { useStore } from "../../../lib/store";

export default function DashboardPage() {
  const { user, token } = useStore();
  const [agents, setAgents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/auth/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setAgents(data.user.agents || []);
        }
      } catch (err) {
        console.error("Failed to fetch profile", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (token) fetchProfile();
  }, [token]);

  // Aggregate stats
  const totalAgents = agents.length;
  const avgTrustScore = totalAgents > 0 
    ? Math.round(agents.reduce((acc, a) => acc + a.trustScore, 0) / totalAgents) 
    : 100;
  const criticalAgents = agents.filter(a => a.status === "SUSPENDED" || a.driftScore >= 75).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Welcome back, {user?.email.split('@')[0]}</h1>
          <p className="text-gray-400">Here's the status of your decentralized AI fleet.</p>
        </div>
        <Link href="/register-agent" className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg transition-colors flex items-center gap-2">
          <Bot className="w-4 h-4" /> Register New Agent
        </Link>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium">Total Agents</h3>
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Bot className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <p className="text-4xl font-bold text-white">{isLoading ? "-" : totalAgents}</p>
          <div className="mt-4 flex items-center gap-2 text-sm text-emerald-400">
            <TrendingUp className="w-4 h-4" /> <span>{agents.filter(a => Date.now() - new Date(a.createdAt).getTime() < 7*86400000).length} registered this week</span>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium">Avg Fleet Trust Score</h3>
            <div className="p-2 bg-emerald-500/20 rounded-lg">
              <ShieldAlert className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-bold text-white">{isLoading ? "-" : avgTrustScore}</p>
            <p className="text-gray-400 mb-1">/ 100</p>
          </div>
          <div className="mt-4 w-full bg-gray-800 rounded-full h-1.5">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${avgTrustScore}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium">Critical Drifts</h3>
            <div className="p-2 bg-red-500/20 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
          </div>
          <p className="text-4xl font-bold text-white">{isLoading ? "-" : criticalAgents}</p>
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-400">
            <Activity className="w-4 h-4" /> <span>Requires immediate attention</span>
          </div>
        </div>
      </div>

      {/* Agents List */}
      <div className="glass-card overflow-hidden mt-8">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Your Agents</h2>
          <button onClick={() => window.location.reload()} aria-label="Refresh dashboard" className="text-gray-400 hover:text-white transition-colors">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-sm">
                <th className="px-6 py-4 font-medium">Agent Name</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Trust Score</th>
                <th className="px-6 py-4 font-medium">Drift Score</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Loading your agents...</td></tr>
              ) : agents.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">You haven't registered any agents yet.</td></tr>
              ) : (
                agents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
                          <Bot className="w-4 h-4 text-cyan-400" />
                        </div>
                        <span className="text-white font-medium">{agent.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">{agent.type}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        agent.trustScore >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        agent.trustScore >= 50 ? 'bg-warning-500/10 text-yellow-400 border-yellow-500/20' : 
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {agent.trustScore}/100
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-800 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full ${agent.driftScore > 50 ? 'bg-red-500' : 'bg-cyan-500'}`} 
                            style={{ width: `${agent.driftScore}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-400">{agent.driftScore}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1.5 text-sm text-gray-300">
                        <span className={`w-2 h-2 rounded-full ${agent.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        {agent.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/agents/${agent.id}`} className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors">
                        View <ExternalLink className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

