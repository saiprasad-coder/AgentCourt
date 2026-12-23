"use client";
import { useStore } from "../lib/store";
export function useWallet() {
  const {walletAddress, walletConnected, connectWallet, disconnectWallet} = useStore();
  return {address: walletAddress, isConnected: walletConnected, isConnecting:false, chainId:undefined,
    connect: () => connectWallet("demo-agent-identity"), disconnect: disconnectWallet};
}
