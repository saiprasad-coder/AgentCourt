"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "../../../lib/store";
import LineChart from "../../../components/LineChart";
import { TrendingUp, ShieldCheck, Activity, Users } from "lucide-react";

export default function AnalyticsPage() {
  const { token } = useStore();
  const [stats, setStats] = useState({ totalAgents: 0, avgTrust: 0, totalDisputes: 0, criticalDrifts: 0 });

  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        const [agentsRes, disputesRes] = await Promise.all([
          fetch("/api/agents", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("/api/disputes", { headers: { Authorization: `Bearer ${token}` } })
        ]);
        
        if (agentsRes.ok && disputesRes.ok) {
          const agentsData = await agentsRes.json();
          const disputesData = await disputesRes.json();
          
          const agents = agentsData.agents || [];
          const disputes = disputesData.disputes || [];
          
          setStats({
            totalAgents: agents.length,
            avgTrust: agents.length > 0 ? Math.round(agents.reduce((acc: number, a: any) => acc + a.trustScore, 0) / agents.length) : 100,
            totalDisputes: disputes.length,
            criticalDrifts: agents.filter((a: any) => a.driftScore >= 75).length,
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    
    if (token) fetchGlobalStats();
  }, [token]);

  // Current database snapshot
  const systemTrustData = {
    labels: ['Current'],
    datasets: [
      {
        label: 'Global Trust Index',
        data: [stats.avgTrust],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const disputeVolumeData = {
    labels: ['Current'],
    datasets: [
      {
        label: 'Disputes Raised',
        data: [stats.totalDisputes],
        borderColor: '#F59E0B',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
      }
    ]
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Network Analytics</h1>
        <p className="text-gray-400">Global health metrics of the AgentCourt decentralized accountability layer.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-blue-400" />
            <h3 className="text-gray-400 text-sm font-medium">Registered Agents</h3>
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalAgents}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-gray-400 text-sm font-medium">Avg Network Trust</h3>
          </div>
          <p className="text-3xl font-bold text-white">{stats.avgTrust}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-yellow-400" />
            <h3 className="text-gray-400 text-sm font-medium">Total Disputes</h3>
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalDisputes}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5 text-red-400" />
            <h3 className="text-gray-400 text-sm font-medium">Critical Drifts</h3>
          </div>
          <p className="text-3xl font-bold text-white">{stats.criticalDrifts}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-4">Current Trust Index</h2>
          <div className="h-[300px]">
            <LineChart data={systemTrustData} title="Global Trust Index" />
          </div>
        </div>
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-4">Dispute Volume</h2>
          <div className="h-[300px]">
            <LineChart data={disputeVolumeData} title="Dispute Volume" />
          </div>
        </div>
      </div>
    </div>
  );
}

