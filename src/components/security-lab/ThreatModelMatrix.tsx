import React, { useState } from 'react';
import { 
  Network, 
  ShieldAlert, 
  ShieldCheck, 
  Zap, 
  Radio, 
  Server, 
  Database, 
  Lock, 
  Key, 
  AlertOctagon, 
  ChevronRight,
  Cpu,
  Layers,
  ArrowRight,
  Github,
  ExternalLink
} from 'lucide-react';

interface AttackScenario {
  id: string;
  name: string;
  mitreId: string;
  category: string;
  description: string;
  entryPoint: string;
  targetNode: string;
  hopPath: number[];
  blockedAtNode: number;
  mitreTactics: string[];
  telemetryLogs: string[];
  architecturalMitigation: string;
}

const ATTACK_SCENARIOS: AttackScenario[] = [
  {
    id: 'bola-attack',
    name: 'BOLA / Broken Object Level Authorization (IDOR)',
    mitreId: 'CWE-639 / MITRE T1078.004',
    category: 'API & Identity Flaw',
    description: 'Offensive adversary attempts to query customer records of tenant B by altering numeric customer IDs while authenticated as tenant A.',
    entryPoint: 'External Internet',
    targetNode: 'Encrypted Database',
    hopPath: [0, 1, 2],
    blockedAtNode: 2,
    mitreTactics: ['Initial Access', 'Privilege Escalation', 'Exfiltration Attempt'],
    telemetryLogs: [
      '[T0] GET /v1/customers/10992 with tenant claim: user_id=4022',
      '[T1] Edge WAF allows valid TLS traffic (Clean payload syntax)',
      '[T2] API Gateway ABAC Interceptor detects object-tenant claim mismatch',
      '[T3] Gateway drops connection: HTTP 403 Forbidden [Code: SEC_BOLA_VIOLATION]',
      '[T4] SIEM Incident triggered: Source IP quarantined for 30 minutes'
    ],
    architecturalMitigation: 'Sahil enforced Attribute-Based Access Control (ABAC) in the Kong Gateway filter layer. Each token request validates tenant_id against database ownership before reaching internal microservices.'
  },
  {
    id: 'arp-lateral',
    name: 'Internal ARP Spoofing & Lateral Movement',
    mitreId: 'MITRE T1557.002 / T1021',
    category: 'Network Infrastructure',
    description: 'Adversary gains access to internal workstation VLAN and floods gratuitous ARP packets to intercept unencrypted inter-VLAN communications.',
    entryPoint: 'Corporate Workstation VLAN',
    targetNode: 'Identity Provider & Vault',
    hopPath: [3, 4],
    blockedAtNode: 3,
    mitreTactics: ['Lateral Movement', 'Man-in-the-Middle', 'Network Sniffing'],
    telemetryLogs: [
      '[T0] Host 10.10.20.45 issues 400 unsolicited gratuitous ARP replies claiming 10.10.20.1',
      '[T1] Enterprise Core Switch Dynamic ARP Inspection (DAI) inspects packets against DHCP Snooping binding database',
      '[T2] Switch detects IP-to-MAC discrepancy (Spoofed MAC vs DHCP binding table)',
      '[T3] Port FastEthernet 0/14 placed into err-disable state automatically',
      '[T4] Syslog sent to SOC: %SEC-ARP-4-PACKET_DROPPED: Untrusted ARP from port Gi0/14'
    ],
    architecturalMitigation: 'Implemented Dynamic ARP Inspection (DAI) + DHCP Snooping on Huawei & Cisco switches with 802.1X Network Access Control. Rogue MAC addresses are instantaneously partitioned.'
  },
  {
    id: 'credential-stuffing',
    name: 'Distributed Credential Stuffing & Bot Wave',
    mitreId: 'MITRE T1110.004 / OWASP AT001',
    category: 'Authentication Attack',
    description: 'Botnet launches high-volume parallel authentication probes across 4,000 distinct IP addresses using compromised password dumps.',
    entryPoint: 'Global Botnet (4000+ IPs)',
    targetNode: 'Identity Provider (Keycloak)',
    hopPath: [0, 1],
    blockedAtNode: 1,
    mitreTactics: ['Credential Access', 'Defense Evasion'],
    telemetryLogs: [
      '[T0] Ingress spikes to 2,400 failed login attempts per second across multi-region proxies',
      '[T1] Cloudflare Edge WAF machine learning detects JA3/JA4 fingerprint of automated HTTP clients',
      '[T2] Managed Challenge / Proof-of-Work puzzle issued to suspect clients; 99.8% fail verification',
      '[T3] Residual requests hit Token Bucket rate-limiter: Max 5 attempts/IP per 300s window',
      '[T4] Identity cluster CPU remains steady at 12% utilization with zero account lockouts'
    ],
    architecturalMitigation: 'Engineered layered edge defense: Edge JA4 TLS fingerprinting combined with behavioral rate limiting and WebAuthn / FIDO2 multi-factor enforcement for all privileged accounts.'
  },
  {
    id: 'dns-tunneling',
    name: 'DNS Tunneling & C2 Data Exfiltration',
    mitreId: 'MITRE T1071.004 / T1048',
    category: 'Covert Channel Exfiltration',
    description: 'Malware inside an internal host encodes sensitive customer records into TXT subdomains of an attacker-controlled external DNS server.',
    entryPoint: 'Internal Host (VLAN 30)',
    targetNode: 'External Attacker Server',
    hopPath: [3, 1, 0],
    blockedAtNode: 1,
    mitreTactics: ['Command and Control', 'Data Exfiltration'],
    telemetryLogs: [
      '[T0] Internal host queries high-entropy subdomain: 7a8f9c1b.exfil.darkcyber.xyz',
      '[T1] Internal DNS resolver detects abnormal Shannon entropy score (>4.8) on DNS lookup query',
      '[T2] Query payload length exceeds RFC baseline threshold for standard A/TXT queries',
      '[T3] Suricata DNS inspection rule flags signature: ET MALWARE High Entropy DNS Tunnel Attempt',
      '[T4] Domain sinkholed to 127.0.0.1 and host quarantined via EDR isolation API'
    ],
    architecturalMitigation: 'Deployed deep packet DNS inspection with response policy zones (RPZ) and behavioral entropy analysis. All direct outbound UDP port 53 is blocked except via hardened internal resolvers.'
  }
];

const ARCHITECTURE_NODES = [
  { id: 0, label: 'External Untrusted Zone', icon: Radio, role: 'Public Internet & Web Traffic', zone: 'Untrusted' },
  { id: 1, label: 'Cloud WAF & DDoS Shield', icon: ShieldCheck, role: 'TLS Termination & Bot Mitigation', zone: 'Perimeter' },
  { id: 2, label: 'API Gateway & mTLS Mesh', icon: Key, role: 'JWT Validation & ABAC RBAC', zone: 'DMZ' },
  { id: 3, label: 'Enterprise Core Switch & VLANs', icon: Cpu, role: 'Dynamic ARP Inspection & 802.1Q', zone: 'Internal' },
  { id: 4, label: 'Identity Cluster & Microservices', icon: Server, role: 'Zero Trust Service-to-Service', zone: 'Internal' },
  { id: 5, label: 'Encrypted Database & Vault', icon: Database, role: 'AES-256 HSM Cryptographic Storage', zone: 'Secure Core' },
];

export const ThreatModelMatrix: React.FC = () => {
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationStep, setSimulationStep] = useState<number>(0);
  const simulationIntervalRef = React.useRef<any>(null);

  const scenario = ATTACK_SCENARIOS[selectedScenarioIndex];

  React.useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    };
  }, []);

  const handleRunSimulation = () => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    setIsSimulating(true);
    setSimulationStep(0);

    let step = 0;
    simulationIntervalRef.current = setInterval(() => {
      step++;
      setSimulationStep(step);
      if (step >= scenario.telemetryLogs.length) {
        if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
        setTimeout(() => setIsSimulating(false), 500);
      }
    }, 850);
  };

  return (
    <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 shadow-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Network className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase tracking-wider font-mono font-bold text-indigo-600 dark:text-indigo-400">
              Feature 2 • Threat Modeling & Zero Trust Matrix
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
            Enterprise Architecture & MITRE ATT&CK Simulator
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            Explore Sahil's defense-in-depth network topology. Select real-world attack vectors to simulate kill chains and observe automated containment at each architectural layer.
          </p>
        </div>

        <button
          onClick={handleRunSimulation}
          disabled={isSimulating}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono tracking-wide flex items-center gap-2 shadow-md hover:shadow-indigo-500/20 transition-all cursor-pointer disabled:opacity-50 shrink-0 self-start md:self-auto"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{isSimulating ? 'SIMULATING KILL-CHAIN...' : 'TRIGGER ATTACK VECTOR'}</span>
        </button>
      </div>

      {/* Sahil's Open Source Contextual Threat Modeler Project Callout */}
      <div className="mt-4 p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-400 shrink-0">
            <Github className="w-4 h-4" />
          </span>
          <p className="text-xs text-zinc-700 dark:text-zinc-300">
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">Sahil's Open-Source Engine:</strong>{' '}
            <span className="text-indigo-600 dark:text-indigo-400 font-medium">Contextual Threat Modeler (CTM)</span> — 1st open-source AI threat modeler generating code-grounded STRIDE artifacts, DFDs, and risk registries.
          </p>
        </div>
        <a
          href="https://github.com/Sahil98677/Contextual-Threat-Modeler"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium font-mono shrink-0 transition-colors shadow-2xs"
        >
          <span>View on GitHub</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Attack Scenario Selector Tabs */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {ATTACK_SCENARIOS.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => {
              setSelectedScenarioIndex(idx);
              setSimulationStep(0);
              setIsSimulating(false);
            }}
            className={`text-left p-3 rounded-xl border text-xs transition-all cursor-pointer ${
              selectedScenarioIndex === idx
                ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-900 dark:text-indigo-200 shadow-xs'
                : 'bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold truncate">
                {item.category}
              </span>
              <span className="text-[10px] font-mono text-zinc-400">{item.mitreId.split(' ')[0]}</span>
            </div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">{item.name}</p>
          </button>
        ))}
      </div>

      {/* Visual Zero Trust Architecture Map */}
      <div className="mt-7 p-4 sm:p-6 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-inner overflow-x-auto">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80 mb-6">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>TOPOLOGY TOPOGRAPHY • ZERO TRUST SEGMENTATION MATRIX</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Secured Node
            </span>
            <span className="flex items-center gap-1.5 text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Mitigation Barrier
            </span>
          </div>
        </div>

        {/* Node Flow Diagram */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 min-w-[700px]">
          {ARCHITECTURE_NODES.map((node) => {
            const Icon = node.icon;
            const isHop = scenario.hopPath.includes(node.id);
            const isBlocked = scenario.blockedAtNode === node.id;

            return (
              <div
                key={node.id}
                className={`relative p-3.5 rounded-xl border flex flex-col justify-between min-h-[140px] transition-all ${
                  isBlocked
                    ? 'bg-red-950/40 border-red-500/80 shadow-lg shadow-red-500/20 ring-1 ring-red-500/50'
                    : isHop
                    ? 'bg-amber-950/20 border-amber-500/50'
                    : 'bg-zinc-900/60 border-zinc-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold">
                      {node.zone}
                    </span>
                    <span className={`w-2 h-2 rounded-full ${
                      isBlocked ? 'bg-red-500 animate-ping' : isHop ? 'bg-amber-400' : 'bg-emerald-500'
                    }`} />
                  </div>

                  <div className="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center mb-2.5">
                    <Icon className="w-4 h-4" />
                  </div>

                  <p className="text-xs font-bold text-zinc-100 leading-snug">
                    {node.label}
                  </p>
                </div>

                <div className="mt-2 pt-2 border-t border-zinc-800/80">
                  <p className="text-[10px] text-zinc-400 font-mono leading-tight">
                    {node.role}
                  </p>
                  {isBlocked && (
                    <span className="inline-block mt-1 text-[9px] font-mono font-bold text-red-400 uppercase tracking-wider bg-red-900/50 px-1 py-0.5 rounded border border-red-700/50">
                      BLOCKED HERE 🛡️
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kill Chain Telemetry & Mitigation Details */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Real-time SIEM Telemetry Logs */}
        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-800 text-zinc-400">
            <span className="flex items-center gap-1.5 font-bold text-zinc-200">
              <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              SURICATA / SOC TELEMETRY AUDIT LOGS
            </span>
            <span className="text-[10px] text-zinc-500">EVENT_STREAM</span>
          </div>

          <div className="space-y-2 max-h-52 overflow-y-auto">
            {scenario.telemetryLogs.map((log, idx) => {
              const isHighlight = idx === simulationStep - 1 || (!isSimulating && idx === scenario.telemetryLogs.length - 1);
              return (
                <div
                  key={idx}
                  className={`p-2 rounded text-[11px] leading-relaxed transition-all ${
                    isHighlight
                      ? 'bg-indigo-950/60 text-indigo-200 border-l-2 border-indigo-400 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-300'
                  }`}
                >
                  {log}
                </div>
              );
            })}
          </div>
        </div>

        {/* Defense-in-Depth Architectural Remediation */}
        <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-zinc-950/60 border border-indigo-100 dark:border-zinc-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-xs font-bold font-mono uppercase text-indigo-900 dark:text-indigo-300">
                Architectural Security Controls (Sahil Mahadik Design)
              </h4>
            </div>

            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed mt-2">
              {scenario.architecturalMitigation}
            </p>

            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <span className="text-[11px] font-mono text-zinc-500 uppercase block mb-1.5">
                MITRE ATT&CK Tactics Covered:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {scenario.mitreTactics.map((tactic) => (
                  <span
                    key={tactic}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium"
                  >
                    {tactic}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 font-mono">
            <span>Standard: NIST SP 800-207 Zero Trust</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Verified Resilient</span>
          </div>
        </div>
      </div>
    </div>
  );
};
