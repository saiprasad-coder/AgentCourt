import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AgentCourt | Decentralized AI Accountability",
  description: "ERC-8004 gives AI agents an identity. AgentCourt makes them accountable.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#0B0E14] text-white antialiased selection:bg-cyan-500/30`}>
        {/* We add a fixed background gradient blob for the premium feel */}
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[120px]" />
          <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] rounded-full bg-cyan-900/20 blur-[120px]" />
        </div>
        <Toaster position="bottom-right" toastOptions={{
          style: {
            background: '#1F2937',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }
        }} />
        {children}
      </body>
    </html>
  );
}
