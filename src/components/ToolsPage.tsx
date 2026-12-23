import React from 'react';
import { ArrowUpRight, ArrowLeft, Terminal, ShieldAlert, Network, Lock, Trophy, Wrench, Github } from 'lucide-react';
import { SecurityLabTab } from './security-lab/SecurityLabModal';
import { PageView } from './PageShell';

interface ToolsPageProps {
  onNavigate: (page: PageView) => void;
  onOpenSecurityLab: (tab?: SecurityLabTab) => void;
  onOpenTerminal: () => void;
}

const CtmPreview: React.FC = () => (
  <div className="w-full h-full bg-[#0d1217] text-[#edf0e9] p-3.5 sm:p-4 flex flex-col justify-between select-none overflow-hidden font-sans">
    {/* Fake browser bar */}
    <div className="flex items-center justify-between text-[9px] text-zinc-400 border-b border-zinc-800/80 pb-2">
      <div className="flex items-center gap-1.5">
        <span className="font-mono font-semibold text-zinc-200 tracking-tight">CTM</span>
        <span className="text-zinc-600">/</span>
        <span className="text-zinc-400 truncate max-w-[140px]">contextual-threat-modeler</span>
      </div>
      <span className="font-mono text-[#c2f970]/90">STRIDE</span>
    </div>

    {/* Main preview layout */}
    <div className="grid grid-cols-[92px_1fr] gap-2.5 flex-1 pt-3 min-h-0">
      {/* Left sidebar */}
      <div className="hidden sm:flex flex-col gap-1.5 border-r border-zinc-800/70 pr-2 text-[9px] text-zinc-400">
        <div className="px-2 py-1 rounded bg-indigo-500/15 text-indigo-300 font-medium truncate">
          Threat Model
        </div>
        <div className="px-2 py-1 rounded truncate">Data Flow</div>
        <div className="px-2 py-1 rounded truncate">Risk Registry</div>
        <div className="px-2 py-1 rounded truncate">Evidence Map</div>
        <div className="mt-auto px-2 py-1 rounded border border-zinc-800 text-[8px] font-mono text-zinc-400 truncate">
          auth.py:142
        </div>
      </div>

      {/* Right workspace */}
      <div className="flex flex-col justify-between min-w-0 col-span-2 sm:col-span-1">
        <div>
          <p className="text-[11px] font-semibold text-indigo-300 tracking-tight">
            Contextual Threat Modeler
          </p>
          <p className="text-[8.5px] text-zinc-400 leading-relaxed mt-0.5 line-clamp-2">
            Code-grounded STRIDE analysis, automated DFDs, and line-level risk verification.
          </p>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-1.5 my-2.5">
          {[
            { val: '6', lbl: 'STRIDE' },
            { val: 'DFD', lbl: 'Graph' },
            { val: 'PDF', lbl: 'Export' },
          ].map((m) => (
            <div
              key={m.lbl}
              className="rounded bg-[#151c24] border border-zinc-800/80 px-2 py-1.5 text-center"
            >
              <div className="text-[12px] font-bold font-mono tabular-nums text-white leading-none">
                {m.val}
              </div>
              <div className="text-[7.5px] text-zinc-500 uppercase tracking-wider mt-1">
                {m.lbl}
              </div>
            </div>
          ))}
        </div>

        {/* Evidence bars */}
        <div className="space-y-1.5">
          {[
            { label: 'Spoofing · auth/jwt.py:48', color: 'bg-indigo-400', w: 'w-[78%]' },
            { label: 'Tampering · api/orders.py:112', color: 'bg-[#c2f970]', w: 'w-[62%]' },
          ].map((row) => (
            <div
              key={row.label}
              className="rounded bg-[#151c24] border border-zinc-800/70 px-2 py-1"
            >
              <div className="text-[8px] font-mono text-zinc-300 truncate">{row.label}</div>
              <div className="h-1 rounded-full bg-zinc-800 mt-1 overflow-hidden">
                <div className={`h-full rounded-full ${row.color} ${row.w}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ApiTestbenchPreview: React.FC = () => (
  <div className="w-full h-full bg-[#0d1217] text-[#edf0e9] p-3.5 sm:p-4 flex flex-col justify-between select-none overflow-hidden font-sans">
    {/* Mini nav header */}
    <div className="flex items-center justify-between text-[9px] text-zinc-400 border-b border-zinc-800/80 pb-2">
      <div className="flex items-center gap-1.5">
        <Lock className="w-3 h-3 text-[#c2f970]" />
        <span className="font-semibold text-zinc-200 tracking-tight">API Testbench</span>
      </div>
      <div className="flex items-center gap-2 font-mono text-[8px] text-zinc-500">
        <span>Endpoints</span>
        <span>JWT</span>
        <span className="text-[#c2f970]">Launch</span>
      </div>
    </div>

    {/* Centered showcase matching screenshot middle card */}
    <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-3">
      <span className="text-[8px] font-mono tracking-widest uppercase text-zinc-500 mb-1.5">
        OWASP API Security Top 10
      </span>
      <h4 className="text-lg sm:text-xl font-bold tracking-tight leading-tight text-white">
        <span className="text-emerald-400">API Security</span>
        <br />
        BOLA Analyzer
      </h4>
      <p className="text-[9px] text-zinc-400 leading-relaxed max-w-[205px] mt-1.5">
        Inspect object-level authorization checks, JWT claims, and RBAC hardening interactively.
      </p>

      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-[9px] font-semibold text-emerald-300">
        Launch Lab
      </div>
    </div>

    {/* Bottom mini metrics row */}
    <div className="grid grid-cols-4 gap-1 pt-2 border-t border-zinc-800/80 text-center">
      {[
        { v: 'API1', k: 'BOLA' },
        { v: 'JWT', k: 'Tokens' },
        { v: 'RBAC', k: 'Checks' },
        { v: '100%', k: 'Local' },
      ].map((item) => (
        <div key={item.k}>
          <div className="text-[11px] font-bold font-mono tabular-nums text-white leading-none">
            {item.v}
          </div>
          <div className="text-[7px] text-zinc-500 uppercase tracking-wider mt-1">
            {item.k}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const PacketConsolePreview: React.FC = () => (
  <div className="w-full h-full bg-[#0d1217] text-[#edf0e9] p-3.5 sm:p-4 flex flex-col justify-between select-none overflow-hidden font-sans">
    {/* Mini header */}
    <div className="flex items-center justify-between text-[9px] text-zinc-400 border-b border-zinc-800/80 pb-2">
      <div className="flex items-center gap-1.5">
        <Network className="w-3 h-3 text-teal-400" />
        <span className="font-mono font-semibold text-zinc-200 tracking-tight">PACKET CONSOLE</span>
      </div>
      <span className="font-mono text-[8px] text-zinc-500">LOCAL TRACE</span>
    </div>

    {/* Headline + subtle signal graphic matching screenshot right card */}
    <div className="flex-1 grid grid-cols-[1.2fr_0.8fr] gap-2 items-center py-2">
      <div className="space-y-1.5 min-w-0">
        <p className="text-[8px] font-mono uppercase tracking-wider text-zinc-500">
          Deep packet inspection
        </p>
        <h4 className="text-[15px] sm:text-[16px] font-bold tracking-tight leading-[1.15] text-white">
          Decode the <span className="text-rose-400">traffic</span> inside any{' '}
          <span className="text-teal-300 font-mono">.pcap</span>
        </h4>
        <p className="text-[8.5px] text-zinc-400 leading-relaxed line-clamp-2">
          Filter TCP flags, catch ARP cache poisoning, and triage SYN flood spikes directly in-browser.
        </p>
      </div>

      {/* Clean signal scope graphic */}
      <div className="aspect-square rounded border border-zinc-800/90 bg-[#121921] flex items-center justify-center p-2">
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <circle cx="50" cy="50" r="38" fill="none" stroke="#27323d" strokeWidth="1" />
          <circle cx="50" cy="50" r="24" fill="none" stroke="#27323d" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="10" y1="50" x2="90" y2="50" stroke="#1e2934" strokeWidth="1" />
          <line x1="50" y1="10" x2="50" y2="90" stroke="#1e2934" strokeWidth="1" />
          <polyline
            points="12,54 26,54 32,38 39,68 46,24 53,74 60,46 68,54 88,54"
            fill="none"
            stroke="#5eead4"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>

    {/* Bottom mini trace table */}
    <div className="space-y-1 pt-2 border-t border-zinc-800/80 font-mono text-[8px]">
      <div className="flex items-center justify-between text-zinc-400">
        <span className="text-teal-300">TCP</span>
        <span className="truncate px-2">10.0.4.12 → 10.0.4.1:443</span>
        <span className="text-amber-300">SYN</span>
      </div>
      <div className="flex items-center justify-between text-zinc-400">
        <span className="text-indigo-300">ARP</span>
        <span className="truncate px-2">Who has 192.168.1.1?</span>
        <span className="text-rose-400">WARN</span>
      </div>
    </div>
  </div>
);

interface FeaturedTool {
  id: string;
  category: string;
  title: string;
  description: string;
  tags: string;
  actionLabel: string;
  href?: string;
  onAction?: () => void;
  preview: React.ReactNode;
}

interface CompactTool {
  id: string;
  category: string;
  title: string;
  description: string;
  actionLabel: string;
  href?: string;
  onAction?: () => void;
  icon: React.ElementType;
}

export const ToolsPage: React.FC<ToolsPageProps> = ({
  onNavigate,
  onOpenSecurityLab,
  onOpenTerminal,
}) => {
  const featuredTools: FeaturedTool[] = [
    {
      id: 'ctm',
      category: 'AI Threat Modeling',
      title: 'Contextual Threat Modeler',
      description:
        'Open-source engine that inspects GitHub repositories or ZIP archives to generate code-grounded STRIDE threat models, Data Flow Diagrams, and risk registries.',
      tags: 'STRIDE · DFDs · Line-number grounding',
      actionLabel: 'View on GitHub',
      href: 'https://github.com/Sahil98677/Contextual-Threat-Modeler',
      preview: <CtmPreview />,
    },
    {
      id: 'api-lab',
      category: 'API Security',
      title: 'API Security & BOLA Testbench',
      description:
        'Interactive OWASP API Top 10 sandbox for testing Broken Object Level Authorization, JWT tampering, and zero-trust remediation patterns.',
      tags: 'BOLA · JWT · Zero Trust',
      actionLabel: 'Try the live tool',
      onAction: () => onOpenSecurityLab('api-playground'),
      preview: <ApiTestbenchPreview />,
    },
    {
      id: 'packet-lab',
      category: 'Network Analysis',
      title: 'Wireshark Packet Forensics Lab',
      description:
        'Browser-based packet inspection lab for isolating TCP handshake anomalies, ARP cache poisoning, DNS tunneling, and SYN flood traces.',
      tags: 'TCP/IP · PCAP · Anomaly Hunting',
      actionLabel: 'Try the live tool',
      onAction: () => onOpenSecurityLab('packet-stream'),
      preview: <PacketConsolePreview />,
    },
  ];

  const moreTools: CompactTool[] = [
    {
      id: 'vapt-scanner',
      category: 'VAPT · Scanner',
      title: 'OWASP Top 10 Scanner',
      description:
        'Simulate vulnerability discovery across web and API targets with CVSS severity ratings and concrete remediation guidance.',
      actionLabel: 'Launch scanner',
      onAction: () => onOpenSecurityLab('scanner'),
      icon: ShieldAlert,
    },
    {
      id: 'zero-trust-matrix',
      category: 'Threat Modeling · Lab',
      title: 'Zero Trust & ATT&CK Matrix',
      description:
        'Interactive kill-chain explorer mapping lateral-movement tactics to FortiGate, ACL, and micro-segmentation controls.',
      actionLabel: 'Open matrix',
      onAction: () => onOpenSecurityLab('threat-model'),
      icon: Network,
    },
    {
      id: 'mini-ctf',
      category: 'CTF · Challenge',
      title: 'Vault Mini-CTF Sandbox',
      description:
        'Three-stage offensive security challenge covering decoding, enumeration, and defensive incident triage.',
      actionLabel: 'Start challenge',
      onAction: () => onOpenSecurityLab('ctf'),
      icon: Trophy,
    },
    {
      id: 'crypto-workbench',
      category: 'Crypto · Networking',
      title: 'Crypto & CIDR Workbench',
      description:
        'Utility suite for hashing, encoding and decoding payloads, and calculating subnet masks and usable host ranges.',
      actionLabel: 'Open workbench',
      onAction: () => onOpenSecurityLab('crypto-tools'),
      icon: Wrench,
    },
    {
      id: 'terminal-cli',
      category: 'CLI · Portfolio',
      title: 'Interactive Terminal CLI',
      description:
        'Keyboard-driven terminal to inspect Sahil’s experience, certifications, skills, and published security projects.',
      actionLabel: 'Open terminal',
      onAction: onOpenTerminal,
      icon: Terminal,
    },
    {
      id: 'network-audit-suite',
      category: 'Python · Bash · CLI',
      title: 'Network Audit Automation Suite',
      description:
        'Automated Nmap discovery, XML parsing, and CVE triage scripts built to cut manual subnet auditing overhead.',
      actionLabel: 'View on GitHub',
      href: 'https://github.com/Sahil98677',
      icon: Github,
    },
  ];

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-3 sm:pb-4">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-[#a0a89f] mb-10 sm:mb-12"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-zinc-950 dark:hover:text-[#c2f970] transition-colors cursor-pointer"
        >
          Home
        </button>
        <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
          /
        </span>
        <span className="text-zinc-900 dark:text-[#edf0e9] font-medium">Tools</span>
      </nav>

      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-10">
        <div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-zinc-500 dark:text-[#a0a89f] mb-3">
            04 <span className="mx-1.5 opacity-60">/</span> Featured projects
          </p>
          <h1
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-zinc-950 dark:text-[#edf0e9] leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            Tools, built to share.
          </h1>
        </div>
        <p className="text-sm text-zinc-600 dark:text-[#a0a89f] max-w-[300px] leading-relaxed md:text-right">
          Three featured builds spanning AI threat modeling, API security, and network forensics.
        </p>
      </div>

      {/* Featured 3-Column Grid */}
      <section aria-label="Featured tools" className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {featuredTools.map((tool) => {
          const isExternal = Boolean(tool.href);
          return (
            <article
              key={tool.id}
              className="group flex flex-col md:grid md:grid-cols-2 lg:flex lg:flex-col rounded-md overflow-hidden border border-zinc-300/90 dark:border-[#2c322d] bg-white/95 dark:bg-[#171b19]/95 transition-colors duration-200 hover:border-zinc-400 dark:hover:border-[#465148]"
            >
              {/* Preview Frame */}
              {isExternal ? (
                <a
                  href={tool.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${tool.title}`}
                  className="block w-full aspect-[1.12] md:aspect-auto md:h-full lg:aspect-[1.12] lg:h-auto bg-[#0d1217] border-b md:border-b-0 md:border-r lg:border-r-0 lg:border-b border-zinc-300/80 dark:border-[#2c322d] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c2f970]"
                >
                  <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.015]">
                    {tool.preview}
                  </div>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={tool.onAction}
                  aria-label={`Launch ${tool.title}`}
                  className="block text-left w-full aspect-[1.12] md:aspect-auto md:h-full lg:aspect-[1.12] lg:h-auto bg-[#0d1217] border-b md:border-b-0 md:border-r lg:border-r-0 lg:border-b border-zinc-300/80 dark:border-[#2c322d] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c2f970]"
                >
                  <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.015]">
                    {tool.preview}
                  </div>
                </button>
              )}

              {/* Card Body */}
              <div className="p-6 sm:p-[26px] flex flex-col gap-3.5 flex-1">
                <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-zinc-500 dark:text-[#a0a89f]">
                  {tool.category}
                </p>

                <h2 className="text-xl sm:text-[23px] font-bold tracking-tight text-zinc-950 dark:text-[#edf0e9] leading-snug">
                  {tool.title}
                </h2>

                <p className="text-sm text-zinc-600 dark:text-[#a0a89f] leading-relaxed">
                  {tool.description}
                </p>

                <p className="font-mono text-[11px] leading-relaxed text-emerald-700 dark:text-[#c2f970] mt-auto pt-2">
                  {tool.tags}
                </p>

                <div className="pt-1">
                  {isExternal ? (
                    <a
                      href={tool.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-3 text-sm font-medium text-zinc-900 dark:text-[#edf0e9] hover:text-emerald-700 dark:hover:text-[#c2f970] transition-colors whitespace-nowrap"
                    >
                      <span>{tool.actionLabel}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={tool.onAction}
                      className="inline-flex items-center gap-3 text-sm font-medium text-zinc-900 dark:text-[#edf0e9] hover:text-emerald-700 dark:hover:text-[#c2f970] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{tool.actionLabel}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* More Tools Section */}
      <section aria-label="More tools" className="mt-16 sm:mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-zinc-950 dark:text-[#edf0e9]">
            More tools
          </h2>
          <p className="text-sm text-zinc-600 dark:text-[#a0a89f]">
            Interactive labs and utilities ready to run directly in the browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[18px]">
          {moreTools.map((tool) => {
            const Icon = tool.icon;
            const isExternal = Boolean(tool.href);
            return (
              <article
                key={tool.id}
                className="group flex flex-col items-start gap-4 p-6 sm:p-7 rounded-md border border-zinc-300/90 dark:border-[#2c322d] bg-white/95 dark:bg-[#171b19]/95 transition-colors duration-200 hover:border-zinc-400 dark:hover:border-[#465148] min-h-[245px]"
              >
                <div className="w-full flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-zinc-500 dark:text-[#a0a89f]">
                    {tool.category}
                  </span>
                  <Icon
                    className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-emerald-700 dark:group-hover:text-[#c2f970] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-[#edf0e9] leading-snug">
                  {tool.title}
                </h3>

                <p className="text-sm text-zinc-600 dark:text-[#a0a89f] leading-relaxed">
                  {tool.description}
                </p>

                <div className="mt-auto pt-2">
                  {isExternal ? (
                    <a
                      href={tool.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-3 text-sm font-medium text-zinc-900 dark:text-[#edf0e9] hover:text-emerald-700 dark:hover:text-[#c2f970] transition-colors whitespace-nowrap"
                    >
                      <span>{tool.actionLabel}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={tool.onAction}
                      className="inline-flex items-center gap-3 text-sm font-medium text-zinc-900 dark:text-[#edf0e9] hover:text-emerald-700 dark:hover:text-[#c2f970] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{tool.actionLabel}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom Return Row */}
      <div className="mt-8 pt-4 border-t border-zinc-300/80 dark:border-[#2c322d] flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-[#a0a89f] hover:text-zinc-950 dark:hover:text-[#edf0e9] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-[#c2f970] hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <span>Let&apos;s connect</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
