import React, { useState } from 'react';
import { 
  Network, 
  Search, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  Terminal, 
  Filter, 
  RefreshCw,
  Eye,
  FileCode,
  Layers
} from 'lucide-react';

interface PacketRecord {
  id: number;
  timeOffset: string;
  source: string;
  sourceMac: string;
  destination: string;
  destMac: string;
  protocol: 'TCP' | 'ARP' | 'DNS' | 'HTTP' | 'TLS';
  length: number;
  info: string;
  tcpFlags?: {
    syn?: boolean;
    ack?: boolean;
    fin?: boolean;
    rst?: boolean;
    psh?: boolean;
  };
  anomaly?: {
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    title: string;
    explanation: string;
    containmentAction: string;
  };
  hexDump: string;
}

export const PacketStreamAnalyzer: React.FC = () => {
  const [filterMode, setFilterMode] = useState<'all' | 'threats' | 'arp' | 'syn'>('all');
  const [selectedPacketId, setSelectedPacketId] = useState<number>(3); // Default to interesting packet

  const packets: PacketRecord[] = [
    {
      id: 1,
      timeOffset: '0.000000',
      source: '192.168.10.45',
      sourceMac: 'b4:96:91:2c:11:4a',
      destination: '192.168.10.1',
      destMac: '00:1a:2b:3c:4d:5e',
      protocol: 'DNS',
      length: 74,
      info: 'Standard query 0x1a42 A api.crescent-security.internal',
      hexDump: '00 1a 2b 3c 4d 5e b4 96 91 2c 11 4a 08 00 45 00 00 3c a1 22 40 00 40 11 f4 1c c0 a8 0a 2d c0 a8 0a 01',
    },
    {
      id: 2,
      timeOffset: '0.001420',
      source: '192.168.10.1',
      sourceMac: '00:1a:2b:3c:4d:5e',
      destination: '192.168.10.45',
      destMac: 'b4:96:91:2c:11:4a',
      protocol: 'DNS',
      length: 90,
      info: 'Standard query response 0x1a42 A 10.20.10.15',
      hexDump: 'b4 96 91 2c 11 4a 00 1a 2b 3c 4d 5e 08 00 45 00 00 4c 11 b9 00 00 40 11 83 87 c0 a8 0a 01 c0 a8 0a 2d',
    },
    {
      id: 3,
      timeOffset: '0.008910',
      source: '192.168.10.189',
      sourceMac: 'e8:65:d4:aa:33:01',
      destination: '192.168.10.254',
      destMac: 'ff:ff:ff:ff:ff:ff',
      protocol: 'ARP',
      length: 42,
      info: 'Gratuitous ARP (is-at e8:65:d4:aa:33:01 claims 192.168.10.1 Gateway IP)',
      anomaly: {
        severity: 'CRITICAL',
        title: 'ARP Cache Poisoning (Man-in-the-Middle)',
        explanation: 'Host e8:65:d4:aa:33:01 is claiming ownership of default gateway IP 192.168.10.1, attempting to hijack campus subnet traffic.',
        containmentAction: 'Triggered Dynamic ARP Inspection (DAI) on Huawei CloudEngine switch port GE0/0/14; MAC isolated and port quarantined.',
      },
      hexDump: 'ff ff ff ff ff ff e8 65 d4 aa 33 01 08 06 00 01 08 00 06 04 00 02 e8 65 d4 aa 33 01 c0 a8 0a 01 00 00 00 00',
    },
    {
      id: 4,
      timeOffset: '0.012400',
      source: '203.0.113.88',
      sourceMac: 'c4:72:95:55:ee:12',
      destination: '192.168.20.10',
      destMac: '00:1a:2b:3c:4d:5e',
      protocol: 'TCP',
      length: 66,
      info: '48922 → 443 [SYN] Seq=0 Win=1024 Len=0 MSS=1460',
      tcpFlags: { syn: true },
      hexDump: '00 1a 2b 3c 4d 5e c4 72 95 55 ee 12 08 00 45 00 00 34 ab 12 40 00 38 06 fa b2 cb 00 71 58 c0 a8 14 0a',
    },
    {
      id: 5,
      timeOffset: '0.012415',
      source: '203.0.113.88',
      sourceMac: 'c4:72:95:55:ee:12',
      destination: '192.168.20.10',
      destMac: '00:1a:2b:3c:4d:5e',
      protocol: 'TCP',
      length: 66,
      info: '48923 → 443 [SYN] Seq=0 Win=1024 Len=0 MSS=1460 (SYN Flood Burst)',
      tcpFlags: { syn: true },
      anomaly: {
        severity: 'HIGH',
        title: 'TCP SYN Flood / Port Exhaustion',
        explanation: 'Single external source IP emitting over 3,500 unacknowledged SYN packets per second without completing TCP 3-way handshake.',
        containmentAction: 'SYN-Proxy and rate-limiting enabled on FortiGate perimeter policy; client dropped after handshake timeout.',
      },
      hexDump: '00 1a 2b 3c 4d 5e c4 72 95 55 ee 12 08 00 45 00 00 34 ab 13 40 00 38 06 fa b1 cb 00 71 58 c0 a8 14 0a',
    },
    {
      id: 6,
      timeOffset: '0.021000',
      source: '10.20.10.15',
      sourceMac: '00:1a:2b:3c:4d:5e',
      destination: '192.168.10.45',
      destMac: 'b4:96:91:2c:11:4a',
      protocol: 'TLS',
      length: 218,
      info: 'TLSv1.3 Application Data (Encrypted Zero-Trust Payload)',
      hexDump: 'b4 96 91 2c 11 4a 00 1a 2b 3c 4d 5e 08 00 45 00 00 dc cc 44 40 00 40 06 d2 e1 c0 a8 14 0f c0 a8 0a 2d 17 03 03',
    },
    {
      id: 7,
      timeOffset: '0.035120',
      source: '192.168.10.14',
      sourceMac: 'aa:bb:cc:dd:ee:ff',
      destination: '192.168.20.80',
      destMac: '00:1a:2b:3c:4d:5e',
      protocol: 'HTTP',
      length: 142,
      info: 'GET /admin/setup.php HTTP/1.1 (Unencrypted internal probing)',
      anomaly: {
        severity: 'MEDIUM',
        title: 'Unauthorized Internal Reconnaissance',
        explanation: 'Workstation VLAN host attempting to probe unencrypted management URI on internal server farm.',
        containmentAction: 'Request dropped by Core Switch Inter-VLAN ACL; alert forwarded to CyCraft SecOps console.',
      },
      hexDump: '00 1a 2b 3c 4d 5e aa bb cc dd ee ff 08 00 45 00 00 80 dd 10 40 00 40 06 b1 01 c0 a8 0a 0e c0 a8 14 50 47 45 54',
    },
  ];

  const filteredPackets = packets.filter((pkt) => {
    if (filterMode === 'threats') return !!pkt.anomaly;
    if (filterMode === 'arp') return pkt.protocol === 'ARP';
    if (filterMode === 'syn') return pkt.tcpFlags?.syn;
    return true;
  });

  const selectedPacket = packets.find((p) => p.id === selectedPacketId) || packets[0];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-teal-600 dark:text-teal-400 font-semibold mb-1">
            <span>Deep Packet Inspection (DPI)</span>
            <span aria-hidden="true">·</span>
            <span>Live PCAP Trace &amp; Forensics</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Wireshark Protocol Dissection &amp; Anomaly Hunter
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Analyze raw pcap frames, isolate protocol anomalies (ARP poisoning, SYN floods, cleartext probes), and inspect containment actions.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-all ${
              filterMode === 'all'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            All Frames
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('threats')}
            className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-all ${
              filterMode === 'threats'
                ? 'bg-red-500 text-white shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-red-500'
            }`}
          >
            Threat Alerts (3)
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('arp')}
            className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-all ${
              filterMode === 'arp'
                ? 'bg-cyan-600 text-white shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-cyan-500'
            }`}
          >
            ARP
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('syn')}
            className={`px-2.5 py-1 text-xs font-mono rounded-lg transition-all ${
              filterMode === 'syn'
                ? 'bg-amber-600 text-white shadow-sm font-semibold'
                : 'text-zinc-500 hover:text-amber-500'
            }`}
          >
            TCP SYN
          </button>
        </div>
      </div>

      {/* Packet Stream Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Packet Stream Table (7 cols) */}
        <div className="lg:col-span-7 bg-zinc-950 rounded-xl border border-zinc-800 overflow-hidden font-mono text-xs">
          
          <div className="p-3 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between text-zinc-400 text-[11px]">
            <span className="flex items-center gap-1.5 text-zinc-200 font-semibold">
              <Network className="w-3.5 h-3.5 text-teal-400" />
              <span>Captured Packet Trace (eth0 SPAN Tap)</span>
            </span>
            <span>{filteredPackets.length} Packets Shown</span>
          </div>

          <div className="overflow-x-auto max-h-[380px] divide-y divide-zinc-900">
            <table className="w-full text-left">
              <thead className="bg-zinc-900/40 text-[10px] text-zinc-500 uppercase tracking-wider sticky top-0 backdrop-blur-sm">
                <tr>
                  <th className="py-2 px-3">No.</th>
                  <th className="py-2 px-2">Time</th>
                  <th className="py-2 px-2">Source</th>
                  <th className="py-2 px-2">Destination</th>
                  <th className="py-2 px-2">Protocol</th>
                  <th className="py-2 px-3">Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/80">
                {filteredPackets.map((pkt) => {
                  const isSelected = pkt.id === selectedPacketId;
                  const hasThreat = !!pkt.anomaly;
                  return (
                    <tr
                      key={pkt.id}
                      onClick={() => setSelectedPacketId(pkt.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-zinc-800 text-white font-semibold'
                          : hasThreat
                          ? 'bg-red-950/20 text-red-200 hover:bg-red-950/40'
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                      }`}
                    >
                      <td className="py-2 px-3 text-[11px] font-mono">{pkt.id}</td>
                      <td className="py-2 px-2 text-[11px] text-zinc-500">{pkt.timeOffset}</td>
                      <td className="py-2 px-2 text-[11px] text-zinc-300 font-mono truncate max-w-[100px]">{pkt.source}</td>
                      <td className="py-2 px-2 text-[11px] text-zinc-300 font-mono truncate max-w-[100px]">{pkt.destination}</td>
                      <td className="py-2 px-2 text-[11px]">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                          pkt.protocol === 'ARP' 
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : pkt.protocol === 'DNS'
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : pkt.protocol === 'TLS'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}>
                          {pkt.protocol}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-[11px] truncate max-w-[200px]">
                        {hasThreat && (
                          <span className="text-red-400 font-bold mr-1.5">⚠</span>
                        )}
                        <span>{pkt.info}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>

        {/* Packet Dissection & Anomaly Insights (5 cols) */}
        <div className="lg:col-span-5 bg-zinc-950 rounded-xl border border-zinc-800 p-4 sm:p-5 text-zinc-100 font-mono text-xs space-y-4">
          
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-zinc-400">
            <span className="flex items-center gap-1.5 text-zinc-200 font-semibold">
              <Eye className="w-4 h-4 text-teal-400" />
              <span>Packet Header Dissection</span>
            </span>
            <span className="text-zinc-500">Frame #{selectedPacket.id}</span>
          </div>

          {/* Anomaly Callout if present */}
          {selectedPacket.anomaly && (
            <div className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>{selectedPacket.anomaly.title}</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-300">
                  {selectedPacket.anomaly.severity}
                </span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                {selectedPacket.anomaly.explanation}
              </p>
              <div className="pt-1.5 border-t border-red-500/20 text-[11px] text-emerald-400">
                <strong>Mitigation:</strong> {selectedPacket.anomaly.containmentAction}
              </div>
            </div>
          )}

          {/* Layer Breakdown */}
          <div className="space-y-2 text-[11px]">
            {/* Ethernet II */}
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
              <div className="text-zinc-400 font-bold mb-1 flex items-center justify-between">
                <span>Ethernet II (Layer 2)</span>
                <span className="text-zinc-500">{selectedPacket.protocol}</span>
              </div>
              <div className="text-zinc-300 space-y-0.5">
                <div>Src MAC: <span className="text-amber-400">{selectedPacket.sourceMac}</span></div>
                <div>Dst MAC: <span className="text-zinc-400">{selectedPacket.destMac}</span></div>
              </div>
            </div>

            {/* IPv4 / Protocol */}
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
              <div className="text-zinc-400 font-bold mb-1">
                Network &amp; Transport Layer
              </div>
              <div className="text-zinc-300 space-y-0.5">
                <div>Source IP: <span className="text-teal-400">{selectedPacket.source}</span></div>
                <div>Destination IP: <span className="text-teal-400">{selectedPacket.destination}</span></div>
                <div>Length: <span className="text-zinc-400">{selectedPacket.length} bytes</span></div>
              </div>
            </div>

            {/* Raw Hex Preview */}
            <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
              <div className="text-zinc-400 font-bold mb-1 flex items-center justify-between">
                <span>Raw Payload Hex</span>
                <span className="text-zinc-500 text-[10px]">Wireshark Dissector</span>
              </div>
              <pre className="text-[10px] text-zinc-400 overflow-x-auto leading-relaxed select-all">
                {selectedPacket.hexDump}
              </pre>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
