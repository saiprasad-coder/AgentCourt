"use client";

import React, { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import { Bell, Search, Menu } from 'lucide-react';
import Link from 'next/link';
import { useStore } from '../lib/store';

export default function Navbar() {
  const { address, isConnected, isConnecting, connect, disconnect } = useWallet();
  const { toggleSidebar, token } = useStore();
  const [notifications, setNotifications] = useState<{id:string; title:string; message:string; read:boolean}[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  useEffect(() => {
    if (!token) return;
    const load = () => fetch("/api/notifications", {headers:{Authorization:`Bearer ${token}`}}).then(r=>r.ok?r.json():null).then(data=>{if(data)setNotifications(data.notifications)}).catch(()=>{});
    load(); const timer=setInterval(load,15000); return ()=>clearInterval(timer);
  },[token]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch("/api/agents", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Filter locally for fast search
          const results = data.agents.filter((a: any) => 
            a.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            a.erc8004Identity.toLowerCase().includes(searchQuery.toLowerCase())
          );
          setSearchResults(results);
        }
      } catch (err) {
        console.error("Search error", err);
      } finally {
        setIsSearching(false);
      }
    }, 300); // debounce
    return () => clearTimeout(timeoutId);
  }, [searchQuery, token]);

  const formatAddress = (addr: string) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-card border-x-0 border-t-0 rounded-none px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 md:hidden hover:bg-white/10 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5 text-gray-300" />
        </button>
        
        <div className="hidden md:flex relative items-center gap-2 px-3 py-2 bg-black/40 border border-white/10 rounded-lg w-64 focus-within:border-cyan-500/50 transition-colors">
          <Search className="w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search agents..." 
            className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-gray-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <div className="absolute top-full left-0 w-full mt-2 bg-[#1F2937] border border-white/10 rounded-lg shadow-2xl overflow-hidden max-h-60 z-50 flex flex-col">
              {isSearching ? (
                <div className="p-4 text-center text-sm text-gray-400">Searching...</div>
              ) : searchResults.length > 0 ? (
                searchResults.map((agent: any) => (
                  <Link 
                    key={agent.id} 
                    href={`/agents/${agent.id}`}
                    onClick={() => setSearchQuery("")}
                    className="p-3 hover:bg-white/5 border-b border-white/5 last:border-0 flex flex-col gap-1 transition-colors"
                  >
                    <span className="text-sm font-medium text-white truncate">{agent.name}</span>
                    <span className="text-xs text-gray-400 truncate font-mono">{agent.erc8004Identity}</span>
                  </Link>
                ))
              ) : (
                <div className="p-4 text-center text-sm text-gray-400">No agents found.</div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative"><button aria-label="Notifications" onClick={() => {setShowNotifications(!showNotifications); if(!showNotifications) fetch("/api/notifications/read",{method:"PUT",headers:{Authorization:`Bearer ${token}`}}).then(r=>{if(r.ok)setNotifications(list=>list.map(n=>({...n,read:true})));}).catch(()=>{});}} className="relative p-2 hover:bg-white/10 rounded-full transition-colors group">
          <Bell className="w-5 h-5 text-gray-300 group-hover:text-white transition-colors" />
          {notifications.some(n=>!n.read) && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-[#0B0E14]"></span>}
        </button>{showNotifications && <div className="absolute right-0 top-full w-72 max-h-80 overflow-auto bg-[#1F2937] border border-white/10 rounded-lg p-3 z-50">{notifications.length ? notifications.map(n=><div key={n.id} className="p-2 border-b border-white/10"><strong className="text-sm">{n.title}</strong><p className="text-xs text-gray-300">{n.message}</p></div>) : <p className="text-gray-400 text-sm">No notifications yet.</p>}</div>}</div>

        {isConnected && address ? (
          <button 
            onClick={disconnect}
            className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm font-medium rounded-lg transition-all flex items-center gap-2"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
            {formatAddress(address)}
          </button>
        ) : (
          <button 
            onClick={connect}
            disabled={isConnecting}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-medium rounded-lg transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] disabled:opacity-50"
          >
            {isConnecting ? "Connecting..." : "Use Demo Identity"}
          </button>
        )}
      </div>
    </nav>
  );
}
