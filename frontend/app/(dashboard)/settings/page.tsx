"use client";

import React, { useState } from "react";
import { useStore } from "../../../lib/store";
import { Settings, Database, Cpu, Wallet, Save, Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user, logout } = useStore();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert("Settings saved successfully.");
    }, 800);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Settings</h1>
        <p className="text-gray-400">Manage your account preferences and integrations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-2">
          <button className="w-full text-left px-4 py-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-lg font-medium transition-colors">
            Account Profile
          </button>
          <button className="w-full text-left px-4 py-3 hover:bg-white/5 text-gray-400 hover:text-white rounded-lg font-medium transition-colors">
            Integrations
          </button>
          <button className="w-full text-left px-4 py-3 hover:bg-white/5 text-gray-400 hover:text-white rounded-lg font-medium transition-colors">
            Notifications
          </button>
        </div>

        <div className="md:col-span-3 space-y-6">
          <div className="glass-card p-6 md:p-8">
            <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">Account Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Email Address</label>
                <input 
                  type="email" 
                  disabled
                  value={user?.email || ""}
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-lg text-gray-400 cursor-not-allowed"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Account Role</label>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-white/10 border border-white/20 rounded text-sm text-white font-mono">
                    {user?.role || "USER"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 md:p-8">
            <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-purple-400" /> AI Integrations
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Claude API Key (Optional)</label>
                <input 
                  type="password" 
                  placeholder="sk-ant-api03-..."
                  className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
                <p className="text-xs text-gray-500 mt-2">If omitted, the platform uses the Mock Rules-Engine Analyzer.</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 md:p-8">
            <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" /> Storage Preferences
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">IPFS Provider</label>
                <select className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-lg text-white outline-none">
                  <option value="local">Local Storage (Mock IPFS)</option>
                  <option value="pinata">Pinata Network</option>
                  <option value="web3storage">Web3.Storage</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4">
            <button 
              onClick={handleLogout}
              className="px-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="px-8 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium rounded-lg flex items-center gap-2 shadow-[0_0_15px_rgba(0,240,255,0.2)] disabled:opacity-70"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
