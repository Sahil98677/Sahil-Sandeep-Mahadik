import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Hash, 
  Code, 
  Binary, 
  Copy, 
  Check, 
  ShieldCheck, 
  ArrowLeftRight, 
  Cpu, 
  Server,
  Layers,
  Sparkles,
  FileText
} from 'lucide-react';

export const CryptoWorkbench: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'hasher' | 'encoder' | 'subnet' | 'headers'>('hasher');

  // Tool 1: Hasher state
  const [hashInput, setHashInput] = useState<string>('Enterprise_ZeroTrust_2026!');
  const [sha256Hash, setSha256Hash] = useState<string>('');
  const [sha512Hash, setSha512Hash] = useState<string>('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Tool 2: Encoder state
  const [encoderInput, setEncoderInput] = useState<string>('admin:super_secret_auth_token_v4');
  const [encodeMode, setEncodeMode] = useState<'base64' | 'hex' | 'url' | 'rot13' | 'binary'>('base64');
  const [encoderOutput, setEncoderOutput] = useState<string>('');
  const [isDecode, setIsDecode] = useState<boolean>(false);
  const [copiedEncoder, setCopiedEncoder] = useState<boolean>(false);

  // Tool 3: CIDR Subnet Calculator state
  const [ipAddress, setIpAddress] = useState<string>('192.168.10.0');
  const [cidrPrefix, setCidrPrefix] = useState<number>(24);

  // Tool 4: Headers generator state
  const [headerProfile, setHeaderProfile] = useState<'fintech' | 'saas' | 'api'>('fintech');
  const [copiedHeaders, setCopiedHeaders] = useState<boolean>(false);

  // Real Web Crypto API for SHA-256 & SHA-512
  useEffect(() => {
    async function calculateHashes() {
      if (!hashInput) {
        setSha256Hash('');
        setSha512Hash('');
        return;
      }
      try {
        const encoder = new TextEncoder();
        const data = encoder.encode(hashInput);

        // SHA-256
        const hashBuffer256 = await crypto.subtle.digest('SHA-256', data);
        const hashArray256 = Array.from(new Uint8Array(hashBuffer256));
        const hashHex256 = hashArray256.map(b => b.toString(16).padStart(2, '0')).join('');
        setSha256Hash(hashHex256);

        // SHA-512
        const hashBuffer512 = await crypto.subtle.digest('SHA-512', data);
        const hashArray512 = Array.from(new Uint8Array(hashBuffer512));
        const hashHex512 = hashArray512.map(b => b.toString(16).padStart(2, '0')).join('');
        setSha512Hash(hashHex512);
      } catch (err) {
        console.error('Crypto error:', err);
      }
    }
    calculateHashes();
  }, [hashInput]);

  // ROT13 helper
  const rot13 = (str: string) => {
    return str.replace(/[a-zA-Z]/g, (c) => {
      const code = c.charCodeAt(0);
      const base = code >= 65 && code <= 90 ? 65 : 97;
      return String.fromCharCode(((code - base + 13) % 26) + base);
    });
  };

  // Live Encoder/Decoder execution
  useEffect(() => {
    try {
      if (!isDecode) {
        // ENCODE
        switch (encodeMode) {
          case 'base64':
            setEncoderOutput(btoa(unescape(encodeURIComponent(encoderInput))));
            break;
          case 'hex':
            setEncoderOutput(
              Array.from(new TextEncoder().encode(encoderInput))
                .map(b => b.toString(16).padStart(2, '0'))
                .join(' ')
            );
            break;
          case 'url':
            setEncoderOutput(encodeURIComponent(encoderInput));
            break;
          case 'rot13':
            setEncoderOutput(rot13(encoderInput));
            break;
          case 'binary':
            setEncoderOutput(
              Array.from(new TextEncoder().encode(encoderInput))
                .map(b => b.toString(2).padStart(8, '0'))
                .join(' ')
            );
            break;
        }
      } else {
        // DECODE
        switch (encodeMode) {
          case 'base64':
            setEncoderOutput(decodeURIComponent(escape(atob(encoderInput.trim()))));
            break;
          case 'hex':
            const cleanHex = encoderInput.replace(/\s+/g, '');
            const bytes = [];
            for (let i = 0; i < cleanHex.length; i += 2) {
              bytes.push(parseInt(cleanHex.substring(i, i + 2), 16));
            }
            setEncoderOutput(new TextDecoder().decode(new Uint8Array(bytes)));
            break;
          case 'url':
            setEncoderOutput(decodeURI(encoderInput));
            break;
          case 'rot13':
            setEncoderOutput(rot13(encoderInput));
            break;
          case 'binary':
            const binArr = encoderInput.trim().split(/\s+/);
            const binBytes = binArr.map(b => parseInt(b, 2));
            setEncoderOutput(new TextDecoder().decode(new Uint8Array(binBytes)));
            break;
        }
      }
    } catch {
      setEncoderOutput('⚠️ Invalid input format for selected encoding scheme.');
    }
  }, [encoderInput, encodeMode, isDecode]);

  // CIDR Subnet Math (Accurate IPv4 subnet calculator)
  const computeSubnet = (ipStr: string, prefix: number) => {
    const parts = ipStr.split('.').map(p => parseInt(p, 10));
    if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
      return null;
    }

    const ipNum = ((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + (parts[3] >>> 0);
    const maskNum = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
    const wildcardNum = (~maskNum) >>> 0;

    const netNum = (ipNum & maskNum) >>> 0;
    const bcastNum = (netNum | wildcardNum) >>> 0;

    const numToIp = (num: number) => [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255,
    ].join('.');

    const totalHosts = Math.pow(2, 32 - prefix);
    const usableHosts = prefix >= 31 ? (prefix === 31 ? 2 : 1) : Math.max(0, totalHosts - 2);

    const firstUsable = prefix >= 31 ? numToIp(netNum) : numToIp(netNum + 1);
    const lastUsable = prefix >= 31 ? numToIp(bcastNum) : numToIp(bcastNum - 1);

    return {
      network: numToIp(netNum),
      broadcast: numToIp(bcastNum),
      netmask: numToIp(maskNum),
      wildcard: numToIp(wildcardNum),
      totalHosts,
      usableHosts,
      firstUsable,
      lastUsable,
      isPrivate: (parts[0] === 10) || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) || (parts[0] === 192 && parts[1] === 168)
    };
  };

  const subnetResult = computeSubnet(ipAddress, cidrPrefix);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    if (type === 'hash256' || type === 'hash512') {
      setCopiedHash(type);
      setTimeout(() => setCopiedHash(null), 2000);
    }
  };

  // Security Headers configurations
  const HEADER_SNIPPETS = {
    fintech: `# Enterprise Banking & FinTech Hardened Headers (Sahil Mahadik - Security Architect)
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'nonce-$cspNonce'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self';" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), camera=(), microphone=(), payment=(self)" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Embedder-Policy "require-corp" always;`,
    saas: `# High-Security Modern SaaS & Cloud Mesh Headers
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header Content-Security-Policy "default-src 'self'; img-src 'self' https: data:; script-src 'self' https://trusted-cdn.com; frame-ancestors 'self';" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Permissions-Policy "camera=(), microphone=()" always;`,
    api: `# High-Throughput RESTful / GraphQL API Headers
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Cache-Control "no-store, no-cache, must-revalidate, private" always;
add_header Access-Control-Allow-Origin "https://app.verified-client.com" always;
add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
add_header Access-Control-Allow-Headers "Authorization, Content-Type, X-Request-ID" always;`
  };

  return (
    <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 shadow-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              <Wrench className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase tracking-wider font-mono font-bold text-teal-600 dark:text-teal-400">
              Feature 4 • Cyber Defense Toolkit & Cryptographic Workbench
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
            Security Engineer & Network Architect Utilities
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            A real-time cryptographic suite and enterprise subnet calculator crafted for SOC analysts, penetration testers, and network engineers.
          </p>
        </div>

        {/* Sub-tool switcher tabs */}
        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
          {[
            { id: 'hasher', label: 'Hash Lab', icon: Hash },
            { id: 'encoder', label: 'Payload Encoder', icon: Binary },
            { id: 'subnet', label: 'CIDR Subnetter', icon: Cpu },
            { id: 'headers', label: 'Headers Hardener', icon: ShieldCheck },
          ].map((tool) => {
            const Icon = tool.icon;
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id as any)}
                className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tool 1: Cryptographic Hash Lab */}
      {activeTool === 'hasher' && (
        <div className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
              Input Plaintext String to Hash (Client-Side Web Crypto API):
            </label>
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 font-mono focus:outline-hidden focus:ring-2 focus:ring-teal-500/40"
              placeholder="Type any password or message..."
            />
          </div>

          <div className="space-y-3">
            {/* SHA-256 */}
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs">
              <div className="flex items-center justify-between text-zinc-400 mb-1.5">
                <span className="text-teal-400 font-bold flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5" />
                  SHA-256 HASH (NIST FIPS 180-4)
                </span>
                <button
                  onClick={() => handleCopy(sha256Hash, 'hash256')}
                  className="hover:text-teal-300 text-zinc-400 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {copiedHash === 'hash256' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedHash === 'hash256' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-zinc-200 break-all select-all font-mono text-[11px] leading-relaxed">
                {sha256Hash || 'Waiting for input...'}
              </p>
            </div>

            {/* SHA-512 */}
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs">
              <div className="flex items-center justify-between text-zinc-400 mb-1.5">
                <span className="text-indigo-400 font-bold flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5" />
                  SHA-512 HASH (High-Security Baseline)
                </span>
                <button
                  onClick={() => handleCopy(sha512Hash, 'hash512')}
                  className="hover:text-indigo-300 text-zinc-400 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {copiedHash === 'hash512' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedHash === 'hash512' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-zinc-200 break-all select-all font-mono text-[11px] leading-relaxed">
                {sha512Hash || 'Waiting for input...'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tool 2: Offensive & Defensive Payload Encoder */}
      {activeTool === 'encoder' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsDecode(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  !isDecode ? 'bg-teal-600 text-white shadow-xs' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Encode Mode
              </button>
              <button
                onClick={() => setIsDecode(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  isDecode ? 'bg-teal-600 text-white shadow-xs' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Decode Mode
              </button>
            </div>

            <div className="flex items-center gap-1">
              {(['base64', 'hex', 'url', 'rot13', 'binary'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setEncodeMode(mode)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase tracking-wider cursor-pointer ${
                    encodeMode === mode
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-bold'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                Input Payload:
              </label>
              <textarea
                rows={4}
                value={encoderInput}
                onChange={(e) => setEncoderInput(e.target.value)}
                className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  Result ({encodeMode.toUpperCase()}):
                </label>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(encoderOutput);
                    setCopiedEncoder(true);
                    setTimeout(() => setCopiedEncoder(false), 2000);
                  }}
                  className="text-xs text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {copiedEncoder ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEncoder ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <textarea
                readOnly
                rows={4}
                value={encoderOutput}
                className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-teal-300 select-all focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tool 3: CIDR Subnet Calculator */}
      {activeTool === 'subnet' && (
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                Base IPv4 Address:
              </label>
              <input
                type="text"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 font-mono focus:outline-hidden"
                placeholder="192.168.1.0"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                CIDR Prefix (/{cidrPrefix}):
              </label>
              <input
                type="number"
                min={0}
                max={32}
                value={cidrPrefix}
                onChange={(e) => setCidrPrefix(Math.min(32, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-100 font-mono focus:outline-hidden"
              />
            </div>
          </div>

          {subnetResult ? (
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-[10px] text-zinc-500 uppercase block">Network ID</span>
                <span className="text-teal-400 font-bold text-sm">{subnetResult.network}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase block">Subnet Mask</span>
                <span className="text-zinc-200 font-bold text-sm">{subnetResult.netmask}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase block">Broadcast IP</span>
                <span className="text-amber-400 font-bold text-sm">{subnetResult.broadcast}</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase block">Usable Host Range</span>
                <span className="text-indigo-300 font-bold text-[11px] truncate block">
                  {subnetResult.firstUsable} - {subnetResult.lastUsable}
                </span>
              </div>

              <div className="col-span-2 sm:col-span-4 pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between text-zinc-400">
                <span>Total Usable Hosts: <strong className="text-emerald-400">{subnetResult.usableHosts.toLocaleString()}</strong></span>
                <span>Wildcard Mask (Cisco/Huawei ACL): <strong className="text-zinc-200">{subnetResult.wildcard}</strong></span>
                <span>Type: <strong className="text-indigo-400">{subnetResult.isPrivate ? 'RFC 1918 Private' : 'Public Routable'}</strong></span>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-red-950/30 border border-red-800 text-xs text-red-300 font-mono">
              ⚠️ Please input a valid IPv4 address (e.g. 10.0.0.0 or 192.168.1.0).
            </div>
          )}
        </div>
      )}

      {/* Tool 4: HTTP Security Header Hardener */}
      {activeTool === 'headers' && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase">Profile:</span>
              {(['fintech', 'saas', 'api'] as const).map((prof) => (
                <button
                  key={prof}
                  onClick={() => setHeaderProfile(prof)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    headerProfile === prof
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {prof}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                navigator.clipboard.writeText(HEADER_SNIPPETS[headerProfile]);
                setCopiedHeaders(true);
                setTimeout(() => setCopiedHeaders(false), 2000);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedHeaders ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedHeaders ? 'Copied Nginx Config' : 'Copy Snippet'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-teal-300 font-mono text-xs overflow-x-auto leading-relaxed shadow-inner">
            {HEADER_SNIPPETS[headerProfile]}
          </pre>
        </div>
      )}
    </div>
  );
};
