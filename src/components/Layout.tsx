/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shield, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg text-white font-sans selection:bg-accent selection:text-black flex flex-col">
      <header className="px-12 py-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-6 h-6 bg-accent rounded flex items-center justify-center text-black group-hover:scale-105 transition-transform">
            <Lock size={14} />
          </div>
          <span className="font-bold tracking-tighter text-xl uppercase">Writing Passwords</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
          <a href="#" className="hover:text-white transition-colors">About Security</a>
          <a href="#" className="hover:text-white transition-colors">Developer API</a>
          <a href="#" className="hover:text-white transition-colors">Self-Host</a>
          <a href="#" className="text-accent hover:opacity-80 transition-opacity">Whitepaper</a>
        </nav>
      </header>
      <main className="flex-1 px-12">
        {children}
      </main>
      <footer className="px-12 py-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-6 bg-white/[0.02]">
        <div className="flex gap-10 text-sm font-medium">
          <div className="flex items-center gap-3 text-white">
            <div className="w-6 h-6 border border-accent rounded-full flex items-center justify-center text-xs text-accent">1</div>
            <span>Write Payload</span>
          </div>
          <div className="flex items-center gap-3 text-text-secondary">
            <div className="w-6 h-6 border border-text-secondary rounded-full flex items-center justify-center text-xs">2</div>
            <span>Local Encryption</span>
          </div>
          <div className="flex items-center gap-3 text-text-secondary">
            <div className="w-6 h-6 border border-text-secondary rounded-full flex items-center justify-center text-xs">3</div>
            <span>Share Secure Link</span>
          </div>
        </div>
        <div className="text-[12px] text-text-secondary opacity-60">
          Current Node: us-east-1-vault | 0.04ms Latency
        </div>
      </footer>
    </div>
  );
}
