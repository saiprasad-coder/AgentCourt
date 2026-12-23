"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../../lib/store";
import React from "react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const {token, setAuth, logout} = useStore();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!token && useStore.getState().token) return;
    if (!token) {router.replace("/login"); return;}
    let cancelled = false;
    fetch("/api/auth/profile", {headers:{Authorization: `Bearer ${token}`}})
      .then(async r => {
        if (cancelled) return;
        if (r.status === 401 || r.status === 403) {logout(); router.replace("/login"); return;}
        if (!r.ok) throw Error("Unable to load session");
        const data = await r.json(); if (!cancelled) {setAuth(token, data.user); setReady(true);}
      }).catch(() => {if (!cancelled) setError("Unable to connect to AgentCourt. Reload to retry.");});
    return () => {cancelled = true;};
  }, [token, router, setAuth, logout]);
  if (!ready) return <div className="p-8 text-gray-400">{error || "Checking session…"}</div>;
  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
