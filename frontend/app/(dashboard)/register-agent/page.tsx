"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Bot, Shield, Code, FileText, Link as LinkIcon, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useStore } from "../../../lib/store";
import { useWallet } from "../../../hooks/useWallet";

export default function RegisterAgentPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { token } = useStore();
  const { address } = useWallet();

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      // Clean up capabilities and policies to arrays
      const capabilitiesArr = data.capabilities.split(",").map((s: string) => s.trim()).filter(Boolean);
      const policiesArr = data.policies.split(",").map((s: string) => s.trim()).filter(Boolean);

      const payload = {
        name: data.name,
        type: data.type,
        walletAddress: address || data.walletAddress,
        erc8004Identity: data.erc8004Identity,
        description: data.description,
        capabilities: capabilitiesArr,
        policies: policiesArr,
      };

      const res = await fetch("http://127.0.0.1:5000/api/agents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to register agent");
      }

      toast.success("Agent registered successfully!");
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Register AI Agent</h1>
        <p className="text-gray-400">Onboard a new AI agent to the decentralized accountability registry.</p>
      </div>

      <div className="glass-card p-6 md:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Agent Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Bot className="h-5 w-5 text-cyan-500" />
                  </div>
                  <input
                    type="text"
                    {...register("name", { required: true })}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                    placeholder="e.g. DeFi Trader Alpha"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Agent Type</label>
                <select
                  {...register("type")}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 appearance-none"
                >
                  <option value="Trading">Trading & DeFi</option>
                  <option value="Moderation">Content Moderation</option>
                  <option value="CustomerSupport">Customer Support</option>
                  <option value="DataAnalysis">Data Analysis</option>
                  <option value="General">General Purpose</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">ERC-8004 Identity Hash/URI</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LinkIcon className="h-5 w-5 text-cyan-500" />
                  </div>
                  <input
                    type="text"
                    {...register("erc8004Identity", { required: true })}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                    placeholder="did:pkh:eip155:1:0x..."
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Wallet Address Override (Optional)</label>
                <input
                  type="text"
                  {...register("walletAddress")}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-gray-400 focus:outline-none focus:border-cyan-500/50"
                  defaultValue={address || ""}
                  placeholder="Defaults to connected wallet"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Declared Capabilities</label>
                <div className="relative">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <Code className="h-5 w-5 text-purple-500" />
                  </div>
                  <textarea
                    {...register("capabilities")}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-500/50 h-24 resize-none"
                    placeholder="E.g. ERC20 Transfers, Reading price feeds, Swapping on Uniswap"
                  ></textarea>
                </div>
                <p className="text-xs text-gray-500 mt-1">Comma separated list of allowed actions.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Declared Policies</label>
                <div className="relative">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <Shield className="h-5 w-5 text-emerald-500" />
                  </div>
                  <textarea
                    {...register("policies")}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50 h-24 resize-none"
                    placeholder="E.g. Never transfer > $1000, Only interact with verified tokens"
                  ></textarea>
                </div>
                <p className="text-xs text-gray-500 mt-1">AI Behavior Engine uses these to flag drift.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Agent Description</label>
                <div className="relative">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <FileText className="h-5 w-5 text-gray-500" />
                  </div>
                  <textarea
                    {...register("description")}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 h-24 resize-none"
                    placeholder="Briefly describe what this agent does..."
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Register Agent On-Chain"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

