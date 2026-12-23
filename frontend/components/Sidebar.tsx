"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Gavel, ShieldAlert, LineChart, Settings, Bot } from 'lucide-react';
import { useStore } from '../lib/store';

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, user } = useStore();

  const links = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Register Agent', href: '/register-agent', icon: Bot },
    { name: 'Disputes', href: '/disputes', icon: Gavel },
    { name: 'Analytics', href: '/analytics', icon: LineChart },
    { name: 'Arbiter Panel', href: '/admin', icon: ShieldAlert },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <aside 
      className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 fixed md:sticky top-0 left-0 z-50 h-screen w-64 glass-card border-y-0 border-l-0 rounded-none flex flex-col`}
    >
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.5)]">
          <ShieldAlert className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">AgentCourt</span>
      </div>

      <div className="flex-1 px-4 py-4 space-y-1">
        {links.filter(link => link.href !== "/admin" || ["ARBITER","ADMIN"].includes(user?.role || "")).map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
          
          return (
            <Link 
              key={link.name} 
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isActive 
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(0,240,255,0.05)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : ''}`} />
              <span className="font-medium">{link.name}</span>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5">
        <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-sm">
          <p className="text-gray-400 mb-2">Network</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-white font-medium">Local demo</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
