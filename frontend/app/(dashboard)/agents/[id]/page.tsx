"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useStore } from "../../../../lib/store";
import LineChart from "../../../../components/LineChart";
import { Bot, Shield, FileText, Activity, AlertTriangle, UploadCloud, CheckCircle2, XCircle, ShieldAlert } from "lucide-react";

export default function AgentDetailsPage() {
  const { id } = useParams();
  const { token } = useStore();
  const [agent, setAgent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // File upload state
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [latestAnalysis, setLatestAnalysis] = useState<any>(null);

  const fetchAgent = async () => {
    try {
      const res = await fetch(`/api/agents/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAgent(data.agent);
        if (data.agent.logs?.length) {try {setLatestAnalysis(JSON.parse(data.agent.logs[0].logData));} catch {/* legacy log */}}
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token && id) fetchAgent();
  }, [token, id]);

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("agentId", id as string);

    try {
      const res = await fetch("/api/logs/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      
      if (res.ok) {
        const data = await res.json();
        setLatestAnalysis(data.analysis);
        fetchAgent(); // Refresh agent state
      } else {
        const err = await res.json();
        alert(err.error || "Upload failed");
      }
    } catch (err) {
      console.error(err);
      alert("Error uploading logs");
    } finally {
      setIsUploading(false);
      setFile(null);
    }
  };

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center text-gray-400">Loading agent data...</div>;
  }

  if (!agent) {
    return <div className="flex h-64 items-center justify-center text-red-400">Agent not found.</div>;
  }

  // Prepare chart data
  const chartLabels = agent.trustHistory?.map((h: any) => new Date(h.timestamp).toLocaleDateString()).reverse() || [];
  const chartDataPoints = agent.trustHistory?.map((h: any) => h.score).reverse() || [];
  
  // If no history, plot the current score
  if (chartLabels.length === 0) {
    chartLabels.push("Current");
    chartDataPoints.push(agent.trustScore);
  }

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Trust Score',
        data: chartDataPoints,
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#10B981',
      }
    ]
  };

  const isRiskHigh = agent.driftScore > 50;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header Profile */}
      <div className="glass-card p-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden border-t-4 border-t-cyan-500">
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.3)] shrink-0 z-10">
          <Bot className="w-12 h-12 text-white" />
        </div>
        
        <div className="flex-1 z-10">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
                {agent.name}
                {agent.status === "ACTIVE" ? (
                  <span className="px-2.5 py-1 text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> ACTIVE
                  </span>
                ) : (
                  <span className="px-2.5 py-1 text-xs bg-red-500/20 text-red-400 border border-red-500/30 rounded-full font-medium flex items-center gap-1">
                    <XCircle className="w-3 h-3" /> {agent.status}
                  </span>
                )}
              </h1>
              <p className="text-cyan-400 text-sm font-mono tracking-wide">{agent.type} v{agent.version}</p>
            </div>
            
            <div className="flex items-center gap-6 bg-black/40 px-6 py-3 rounded-xl border border-white/5">
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Trust Score</p>
                <p className={`text-3xl font-bold ${agent.trustScore >= 80 ? 'text-emerald-400' : agent.trustScore >= 50 ? 'text-yellow-400' : 'text-red-500'}`}>
                  {agent.trustScore}
                </p>
              </div>
              <div className="w-px h-10 bg-white/10"></div>
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Drift Score</p>
                <p className={`text-3xl font-bold ${isRiskHigh ? 'text-red-500' : 'text-cyan-400'}`}>
                  {agent.driftScore}%
                </p>
              </div>
            </div>
          </div>
          
          <p className="text-gray-300 max-w-3xl leading-relaxed">{agent.description || "No description provided."}</p>
          
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-gray-400 font-mono bg-white/5 inline-flex p-3 rounded-lg border border-white/10">
            <div><span className="text-gray-500">DID:</span> {agent.erc8004Identity.substring(0, 24)}...</div>
            <div className="w-px bg-white/20"></div>
            <div><span className="text-gray-500">Identity label:</span> {agent.walletAddress.substring(0, 12)}...</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Logs and Analysis */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* AI Explainability View (Shows up when latestAnalysis exists) */}
          {latestAnalysis && (
            <div className="glass-card p-6 border-l-4 border-l-purple-500 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Activity className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{latestAnalysis.method === "model" ? "Model-Assisted Behavior Report" : "Rule-Based Behavior Report"}</h2>
                  <p className="text-sm text-gray-400">Drift analysis generated from uploaded execution logs.</p>
                </div>
                <div className="ml-auto">
                   <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    latestAnalysis.riskLevel === 'Low' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                    latestAnalysis.riskLevel === 'Critical' ? 'bg-red-500/20 text-red-500 border-red-500/30' :
                    'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                   }`}>
                     {latestAnalysis.riskLevel.toUpperCase()} RISK
                   </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">Summary</h3>
                  <p className="text-white text-lg">{latestAnalysis.summary}</p>
                </div>
                
                <div className="bg-black/40 p-4 rounded-lg border border-white/5">
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-2">Reasoning</h3>
                  <p className="text-gray-300">{latestAnalysis.reason}</p>
                </div>

                <div className="bg-red-500/5 p-4 rounded-lg border border-red-500/10">
                  <h3 className="text-sm font-medium text-red-400 flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4" /> Evidence Extract
                  </h3>
                  <p className="font-mono text-sm text-gray-300 break-words">{latestAnalysis.evidence}</p>
                </div>

                <div className="bg-blue-500/5 p-4 rounded-lg border border-blue-500/10">
                  <h3 className="text-sm font-medium text-blue-400 uppercase tracking-wider mb-1">Recommendation</h3>
                  <p className="text-gray-300">{latestAnalysis.recommendation}</p>
                </div>
              </div>
            </div>
          )}

          {/* Upload Logs Form */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
              <UploadCloud className="w-5 h-5 text-cyan-500" /> Upload Execution Logs
            </h2>
            <p className="text-gray-400 text-sm mb-6">Upload raw execution logs (.txt or .json) for the AI Behavior Drift Engine to analyze compliance against declared policies.</p>
            
            <form onSubmit={handleFileUpload} className="flex flex-col sm:flex-row gap-4">
              <input 
                type="file" 
                accept=".txt,.json"
                onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                className="flex-1 block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20"
              />
              <button 
                type="submit" 
                disabled={!file || isUploading}
                className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg font-medium transition-all hover:opacity-90 disabled:opacity-50 min-w-[140px] flex justify-center"
              >
                {isUploading ? <Activity className="w-5 h-5 animate-spin" /> : "Run Analysis"}
              </button>
            </form>
          </div>

          {/* Historical Logs Table */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-white mb-6">Historical Log Uploads</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="text-gray-500 border-b border-white/10">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Evidence Digest</th>
                    <th className="pb-3 font-medium">Analysis Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {agent.logs?.length === 0 ? (
                    <tr><td colSpan={3} className="py-6 text-center text-gray-600">No logs uploaded yet.</td></tr>
                  ) : (
                    agent.logs?.map((log: any) => {
                      let summary = "Pending";
                      try {
                        const parsed = JSON.parse(log.logData);
                        summary = parsed.summary || parsed.riskLevel + " Risk";
                      } catch(e) {}

                      return (
                        <tr key={log.id}>
                          <td className="py-4 text-gray-400">{new Date(log.timestamp).toLocaleString()}</td>
                          <td className="py-4">
                            <button type="button" onClick={async()=>{const r=await fetch(`/api/logs/evidence/${log.id}`,{headers:{Authorization:`Bearer ${token}`}});if(!r.ok){alert("Evidence unavailable");return;}const url=URL.createObjectURL(await r.blob());const a=document.createElement("a");a.href=url;a.download="evidence.txt";a.click();URL.revokeObjectURL(url);}} className="font-mono text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">{log.ipfsHash.substring(0,16)}…</button>
                          </td>
                          <td className="py-4 text-gray-300">{summary}</td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column - Charts and Policies */}
        <div className="space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-4">Trust Score Trend</h2>
            <div className="h-64">
              <LineChart data={chartData} title="Trust Score" />
            </div>
          </div>

          <div className="glass-card p-6 bg-gradient-to-b from-transparent to-black/40">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-emerald-400" /> Declared Policies
            </h2>
            <ul className="space-y-3">
              {agent.policies && JSON.parse(agent.policies).map((p: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                  <div className="min-w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5"></div>
                  {p}
                </li>
              ))}
              {(!agent.policies || JSON.parse(agent.policies).length === 0) && (
                <li className="text-sm text-gray-500 italic">No policies declared.</li>
              )}
            </ul>
          </div>
          
          <div className="glass-card p-6 bg-gradient-to-b from-transparent to-black/40">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-purple-400" /> Declared Capabilities
            </h2>
            <ul className="space-y-3 flex flex-wrap gap-2">
              {agent.capabilities && JSON.parse(agent.capabilities).map((c: string, i: number) => (
                <li key={i} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300">
                  {c}
                </li>
              ))}
              {(!agent.capabilities || JSON.parse(agent.capabilities).length === 0) && (
                <li className="text-sm text-gray-500 italic w-full">No capabilities declared.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
