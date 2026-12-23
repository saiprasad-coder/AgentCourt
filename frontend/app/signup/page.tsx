"use client";

import React, { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, Mail, Lock, ArrowRight, Loader2, User } from "lucide-react";
import toast from "react-hot-toast";
import { useStore } from "../../lib/store";

export default function SignupPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const submitting = useRef(false);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();
  const setAuth = useStore((state) => state.setAuth);

  const onSubmit = async (data: any) => {
    if (submitting.current) return;
    submitting.current = true;
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, password: data.password, role: "USER" }),
      });

      const json = await res.json().catch(() => null);
      if (!json) throw new Error("Authentication service unavailable. Check the backend server.");

      if (!res.ok) {
        throw new Error(json.error || "Signup failed");
      }

      setAuth(json.token, json.user);
      toast.success("Account created successfully!");
      router.push("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message);
      toast.error(err.message, { id: "auth-error" });
    } finally {
      submitting.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-[#0B0E14] px-4">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />

      <Link href="/" className="absolute top-8 left-8 flex items-center gap-3 hover:opacity-80 transition-opacity">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
          <ShieldAlert className="w-4 h-4 text-white" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">AgentCourt</span>
      </Link>

      <div className="w-full max-w-md z-10">
        <div className="glass-card p-8 shadow-2xl mt-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
            <p className="text-gray-400 text-sm">Join the decentralized trust layer</p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="email"
                  {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" } })}
                  className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-gray-600"
                  placeholder="admin@agentcourt.com"
                />
              </div>
              {errors.email && <span className="text-xs text-red-400 mt-1 block">{String(errors.email.message)}</span>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="password"
                  {...register("password", { required: "Password is required", validate: (value: string) => (value.length >= 8 && new TextEncoder().encode(value).length <= 72) || "Use at least 8 characters and no more than 72 UTF-8 bytes" })}
                  className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-gray-600"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <span className="text-xs text-red-400 mt-1 block">{String(errors.password.message)}</span>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Account Role</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-500" />
                </div>
                <select
                  {...register("role")}
                  className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all appearance-none"
                >
                  <option value="USER">Agent Owner (User)</option>

                </select>
              </div>
              <p className="text-xs text-gray-500 mt-2">Arbiter access is assigned by the deployment administrator.</p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] disabled:opacity-70 mt-4"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>Sign Up <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-400">
            Already have an account? <Link href="/login" className="text-cyan-400 hover:text-cyan-300 font-medium">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
