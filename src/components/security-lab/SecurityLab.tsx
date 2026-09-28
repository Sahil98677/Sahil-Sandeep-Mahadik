import React, { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  Network, 
  Trophy, 
  Wrench, 
  Terminal, 
  Lock, 
  Sparkles,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { VulnerabilityScanner } from './VulnerabilityScanner';
import { ThreatModelMatrix } from './ThreatModelMatrix';
import { MiniCTFSandbox } from './MiniCTFSandbox';
import { CryptoWorkbench } from './CryptoWorkbench';
import { ApiSecurityPlayground } from './ApiSecurityPlayground';
import { PacketStreamAnalyzer } from './PacketStreamAnalyzer';

export type SecurityLabTab = 'api-playground' | 'packet-stream' | 'scanner' | 'threat-model' | 'ctf' | 'crypto-tools';

export const SecurityLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SecurityLabTab>('api-playground');

  const tabs = [
    {
      id: 'api-playground' as SecurityLabTab,
      label: 'API Security & BOLA Testbench',
      shortLabel: 'API Security',
      icon: Lock,
      badge: 'OWASP API #1',
      badgeColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      desc: 'BOLA, JWT exploit & zero-trust remediation',
    },
    {
      id: 'packet-stream' as SecurityLabTab,
      label: 'Wireshark Packet Forensics',
      shortLabel: 'Packet Forensics',
      icon: Network,
      badge: 'Live PCAP Trace',
      badgeColor: 'text-teal-500 bg-teal-500/10 border-teal-500/20',
      desc: 'DPI trace, ARP poisoning & SYN flood inspection',
    },
    {
      id: 'scanner' as SecurityLabTab,
      label: 'VAPT & Vulnerability Scanner',
      shortLabel: 'VAPT Scanner',
      icon: ShieldAlert,
      badge: 'OWASP Top 10',
      badgeColor: 'text-red-500 bg-red-500/10 border-red-500/20',
      desc: 'Live security audit & CVSS scorecard',
    },
    {
      id: 'threat-model' as SecurityLabTab,
      label: 'Threat Modeling & Zero Trust',
      shortLabel: 'Zero Trust Matrix',
      icon: Shield,
      badge: 'MITRE ATT&CK',
      badgeColor: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
      desc: 'Enterprise architecture kill-chain simulator',
    },
    {
      id: 'ctf' as SecurityLabTab,
      label: '"Hack Sahil\'s Vault" Mini-CTF',
      shortLabel: 'Vault CTF',
      icon: Trophy,
      badge: 'Gamified Sandbox',
      badgeColor: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      desc: '3-stage offensive whitehat challenges',
    },
    {
      id: 'crypto-tools' as SecurityLabTab,
      label: 'Cyber Defense & Crypto Tools',
      shortLabel: 'Crypto Workbench',
      icon: Wrench,
      badge: 'Live Utilities',
      badgeColor: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      desc: 'Hashes, payload encoder & CIDR subnetter',
    },
  ];

  return (
    <section id="security-lab" className="py-16 sm:py-24 relative overflow-hidden">
      {/* Decorative Cyber Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-indigo-500/10 via-red-500/5 to-teal-500/10 blur-3xl pointer-events-none -z-10 rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/5 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700/80 text-xs font-mono font-semibold text-zinc-800 dark:text-zinc-200 mb-4 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>INTERACTIVE SECURITY ARCHITECTURE LAB</span>
            <span className="text-zinc-400">|</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-bold">Security Architecture &amp; VAPT</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Offensive & Defensive Security Operations Center
          </h2>

          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Hands-on technical showcases demonstrating real-world cybersecurity engineering: live vulnerability assessments, zero-trust network topologies, gamified CTF challenges, and cryptographic utilities.
          </p>
        </div>

        {/* Feature Navigation Switcher Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                  isActive
                    ? 'bg-white dark:bg-zinc-900 border-zinc-900 dark:border-zinc-100 shadow-xl ring-2 ring-zinc-900/10 dark:ring-white/10 scale-[1.02]'
                    : 'bg-white/60 dark:bg-zinc-900/40 border-zinc-200/90 dark:border-zinc-800/90 hover:bg-white dark:hover:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isActive 
                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs' 
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 group-hover:scale-105 transition-transform'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${tab.badgeColor}`}>
                      {tab.badge}
                    </span>
                  </div>

                  <h3 className={`text-sm font-bold tracking-tight ${
                    isActive ? 'text-zinc-950 dark:text-white' : 'text-zinc-800 dark:text-zinc-200'
                  }`}>
                    {tab.label}
                  </h3>
                </div>

                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                  {tab.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Dynamic Feature Container */}
        <div className="transition-opacity duration-300">
          {activeTab === 'api-playground' && <ApiSecurityPlayground />}
          {activeTab === 'packet-stream' && <PacketStreamAnalyzer />}
          {activeTab === 'scanner' && <VulnerabilityScanner />}
          {activeTab === 'threat-model' && <ThreatModelMatrix />}
          {activeTab === 'ctf' && <MiniCTFSandbox />}
          {activeTab === 'crypto-tools' && <CryptoWorkbench />}
        </div>
      </div>
    </section>
  );
};
