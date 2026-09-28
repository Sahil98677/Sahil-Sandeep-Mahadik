import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldAlert, 
  Network, 
  Trophy, 
  Wrench, 
  Sparkles,
  Maximize2,
  Minimize2,
  Terminal,
  ShieldCheck
} from 'lucide-react';
import { VulnerabilityScanner } from './VulnerabilityScanner';
import { ThreatModelMatrix } from './ThreatModelMatrix';
import { MiniCTFSandbox } from './MiniCTFSandbox';
import { CryptoWorkbench } from './CryptoWorkbench';
import { ApiSecurityPlayground } from './ApiSecurityPlayground';
import { PacketStreamAnalyzer } from './PacketStreamAnalyzer';

export type SecurityLabTab = 'api-playground' | 'packet-stream' | 'scanner' | 'threat-model' | 'ctf' | 'crypto-tools';

interface SecurityLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: SecurityLabTab;
}

export const SecurityLabModal: React.FC<SecurityLabModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'api-playground',
}) => {
  const [activeTab, setActiveTab] = useState<SecurityLabTab>(defaultTab);

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs = [
    {
      id: 'api-playground' as SecurityLabTab,
      label: 'API Security',
      fullName: 'API Security & BOLA Testbench',
      icon: Terminal,
      badge: 'OWASP API #1',
      badgeColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30',
      desc: 'BOLA, JWT exploit & zero-trust remediation',
    },
    {
      id: 'packet-stream' as SecurityLabTab,
      label: 'Packet Forensics',
      fullName: 'Wireshark Packet Forensics',
      icon: Network,
      badge: 'Live PCAP Trace',
      badgeColor: 'text-teal-500 bg-teal-500/10 border-teal-500/30',
      desc: 'DPI trace, ARP poisoning & SYN flood inspection',
    },
    {
      id: 'scanner' as SecurityLabTab,
      label: 'VAPT Scanner',
      fullName: 'VAPT & Vulnerability Scanner',
      icon: ShieldAlert,
      badge: 'OWASP Top 10',
      badgeColor: 'text-red-500 bg-red-500/10 border-red-500/30',
      desc: 'Live vulnerability scan & CVSS scorecard',
    },
    {
      id: 'threat-model' as SecurityLabTab,
      label: 'Zero Trust Matrix',
      fullName: 'Threat Modeling & Zero Trust',
      icon: ShieldCheck,
      badge: 'MITRE ATT&CK',
      badgeColor: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/30',
      desc: 'Enterprise architecture kill-chain simulator',
    },
    {
      id: 'ctf' as SecurityLabTab,
      label: 'Mini-CTF Vault',
      fullName: '"Hack Sahil\'s Vault" Mini-CTF',
      icon: Trophy,
      badge: 'Gamified Sandbox',
      badgeColor: 'text-amber-500 bg-amber-500/10 border-amber-500/30',
      desc: '3-stage offensive whitehat challenges',
    },
    {
      id: 'crypto-tools' as SecurityLabTab,
      label: 'Crypto Workbench',
      fullName: 'Cyber Defense & Crypto Tools',
      icon: Wrench,
      badge: 'Live Utilities',
      badgeColor: 'text-purple-500 bg-purple-500/10 border-purple-500/30',
      desc: 'Hashes, payload encoder & CIDR subnetter',
    },
  ];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-6xl max-h-[92vh] flex flex-col bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="security-lab-title"
      >
        {/* Top Control Bar */}
        <div className="px-4 sm:px-6 py-3.5 bg-white/90 dark:bg-zinc-900/90 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 id="security-lab-title" className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                  Sahil&apos;s Cyber Security Operations Lab
                </h2>
                <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-bold">
                  Security Architecture &bull; VAPT
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:block">
                Interactive Technical Demonstrations &bull; Offensive &amp; Defensive Security Architecture
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Close Security Lab (Esc)"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="px-4 sm:px-6 py-2.5 bg-zinc-200/50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs border border-zinc-300 dark:border-zinc-700'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-red-500 dark:text-red-400' : 'text-zinc-400'}`} />
                <span>{tab.label}</span>
                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border font-bold hidden sm:inline ${tab.badgeColor}`}>
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Modal Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          {activeTab === 'api-playground' && <ApiSecurityPlayground />}
          {activeTab === 'packet-stream' && <PacketStreamAnalyzer />}
          {activeTab === 'scanner' && <VulnerabilityScanner />}
          {activeTab === 'threat-model' && <ThreatModelMatrix />}
          {activeTab === 'ctf' && <MiniCTFSandbox />}
          {activeTab === 'crypto-tools' && <CryptoWorkbench />}
        </div>
      </div>
    </div>
  );
};
