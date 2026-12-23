import React from 'react';
import { 
  ShieldAlert, 
  ArrowRight, 
  Trophy, 
  Network, 
  Wrench, 
  Lock, 
  Terminal, 
  ExternalLink,
  Github,
  Sparkles
} from 'lucide-react';
import { SecurityLabTab } from './SecurityLabModal';

interface SecurityLabBannerProps {
  onOpenLab: (tab?: SecurityLabTab) => void;
}

export const SecurityLabBanner: React.FC<SecurityLabBannerProps> = ({ onOpenLab }) => {
  const labBadges: {
    id: SecurityLabTab;
    label: string;
    icon: React.ElementType;
    color: string;
  }[] = [
    {
      id: 'api-playground',
      label: 'API Security & BOLA',
      icon: Lock,
      color: 'text-emerald-400 group-hover:text-emerald-300',
    },
    {
      id: 'packet-stream',
      label: 'Wireshark Forensics',
      icon: Terminal,
      color: 'text-teal-400 group-hover:text-teal-300',
    },
    {
      id: 'scanner',
      label: 'OWASP Top 10 Scanner',
      icon: ShieldAlert,
      color: 'text-red-400 group-hover:text-red-300',
    },
    {
      id: 'threat-model',
      label: 'Zero Trust Matrix',
      icon: Network,
      color: 'text-indigo-400 group-hover:text-indigo-300',
    },
    {
      id: 'ctf',
      label: 'Vault Mini-CTF',
      icon: Trophy,
      color: 'text-amber-400 group-hover:text-amber-300',
    },
    {
      id: 'crypto-tools',
      label: 'Crypto Workbench',
      icon: Wrench,
      color: 'text-purple-400 group-hover:text-purple-300',
    },
  ];

  return (
    <section id="tools" className="py-12 scroll-mt-20 bg-gradient-to-b from-transparent to-zinc-200/50 dark:to-zinc-950/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 md:p-10 shadow-2xl text-white transition-all duration-200 hover:border-zinc-700/90"
        >
          {/* Ambient Cyber Light Effect */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-10 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-[11px] font-mono font-bold text-red-400 mb-3.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>OFFENSIVE &amp; DEFENSIVE CYBER LAB</span>
                <span className="text-zinc-600">&bull;</span>
                <span className="text-zinc-300">Security Architecture &bull; VAPT</span>
              </div>

              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                Test Sahil&apos;s Live Security Tools &amp; CTF
              </h3>

              <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Looking for technical proof? Explore the interactive <strong>API Security Testbench</strong>, <strong>Wireshark Packet Forensics</strong>, <strong>VAPT Vulnerability Scanner</strong>, <strong>Zero Trust Kill-Chain</strong>, <strong>Vault CTF</strong>, and <strong>Cryptographic Utilities</strong>.
              </p>

              {/* Interactive Tool Badges (Click directly to launch that tool) */}
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-mono">
                {labBadges.map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <button
                      key={badge.id}
                      type="button"
                      onClick={() => onOpenLab(badge.id)}
                      title={`Launch ${badge.label}`}
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-800/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 hover:border-zinc-600 flex items-center gap-1.5 transition-all shadow-xs group cursor-pointer"
                    >
                      <Icon className={`w-3.5 h-3.5 ${badge.color} transition-colors`} />
                      <span>{badge.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenLab('api-playground')}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-xl shadow-red-600/25 transition-all duration-200 hover:scale-103 cursor-pointer group"
              >
                <span>Launch Interactive Lab</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Featured Open-Source Tool: Contextual Threat Modeler */}
          <div className="relative z-10 mt-6 pt-6 border-t border-zinc-800/90 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shrink-0 mt-0.5">
                <Github className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-semibold">
                    Open-Source Tool
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white">
                    Contextual Threat Modeler (CTM)
                  </h4>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Analyze GitHub repos or ZIP archives to generate code-grounded STRIDE threat models, Data Flow Diagrams (DFDs), and risk registries verified down to exact source files and line numbers.
                </p>
              </div>
            </div>

            <a
              href="https://github.com/Sahil98677/Contextual-Threat-Modeler"
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold transition-all duration-200 hover:scale-103 shadow-lg shadow-indigo-600/20"
            >
              <Github className="w-4 h-4" />
              <span>View on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
