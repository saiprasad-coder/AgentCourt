"use client";

import { createWeb3Modal, defaultConfig, useWeb3Modal, useWeb3ModalAccount, useDisconnect } from '@web3modal/ethers/react';
import { useEffect, useState } from 'react';
import { useStore } from '../lib/store';

// 1. Get projectId at https://cloud.walletconnect.com
const projectId = 'b23e7b1c1e5dc42e1261ea7064d7c674'; // Public generic ID for hackathons

// 2. Set chains
const mainnet = {
  chainId: 1,
  name: 'Ethereum',
  currency: 'ETH',
  explorerUrl: 'https://etherscan.io',
  rpcUrl: 'https://cloudflare-eth.com'
}

const local = {
  chainId: 31337,
  name: 'Localhost',
  currency: 'ETH',
  explorerUrl: '',
  rpcUrl: 'http://127.0.0.1:8545'
}

// 3. Create a metadata object
const metadata = {
  name: 'AgentCourt',
  description: 'Decentralized AI Accountability',
  url: 'http://localhost:3000',
  icons: ['https://avatars.mywebsite.com/']
}

// 4. Create Ethers config
const ethersConfig = defaultConfig({
  metadata,
  enableEIP6963: true,
  enableInjected: true,
  enableCoinbase: true,
})

// 5. Create a Web3Modal instance
createWeb3Modal({
  ethersConfig,
  chains: [local, mainnet],
  projectId,
  enableAnalytics: true,
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#06b6d4',
  }
})

export function useWallet() {
  const { address, chainId, isConnected } = useWeb3ModalAccount();
  const { open } = useWeb3Modal();
  const { disconnect } = useDisconnect();
  const { connectWallet, disconnectWallet } = useStore();

  useEffect(() => {
    if (isConnected && address) {
      connectWallet(address);
    } else {
      disconnectWallet();
    }
  }, [isConnected, address, connectWallet, disconnectWallet]);

  return {
    address,
    isConnected,
    isConnecting: false, // Handled internally by modal UI
    chainId,
    connect: () => open(),
    disconnect: () => disconnect()
  };
}
