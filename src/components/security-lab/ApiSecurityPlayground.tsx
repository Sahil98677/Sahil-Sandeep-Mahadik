import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Lock, 
  CheckCircle, 
  AlertTriangle, 
  Send, 
  RefreshCw, 
  Code, 
  Terminal, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const ApiSecurityPlayground: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<'bola' | 'jwt' | 'rate-limit'>('bola');
  const [tenantParam, setTenantParam] = useState<string>('tenant_9999'); // Attempting to access someone else's tenant
  const [authTokenValid, setAuthTokenValid] = useState<boolean>(true);
  const [defenseEnabled, setDefenseEnabled] = useState<boolean>(true);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<{
    status: number;
    statusText: string;
    responseTimeMs: number;
    finding: 'SAFE' | 'VULNERABLE' | 'BLOCKED';
    cvssScore?: string;
    details: string;
    payloadPreview: string;
  } | null>(null);

  const handleExecuteAudit = () => {
    setIsAuditing(true);
    setAuditResult(null);

    setTimeout(() => {
      setIsAuditing(false);

      if (selectedScenario === 'bola') {
        const isAccessingOwn = tenantParam === 'tenant_1042';
        if (defenseEnabled) {
          if (isAccessingOwn) {
            setAuditResult({
              status: 200,
              statusText: 'OK',
              responseTimeMs: 34,
              finding: 'SAFE',
              details: 'Authenticated user matches path tenant ID [tenant_1042]. Access granted with least-privilege scope.',
              payloadPreview: JSON.stringify({
                status: 'success',
                tenant_id: 'tenant_1042',
                company: 'Apex Logistics Corp',
                billing_tier: 'Enterprise',
                data_records: 4820,
              }, null, 2),
            });
          } else {
            setAuditResult({
              status: 403,
              statusText: 'Forbidden - Policy Rejection',
              responseTimeMs: 12,
              finding: 'BLOCKED',
              details: `Zero Trust BOLA Shield blocked request: JWT subject tenant [tenant_1042] does not match target resource [${tenantParam}]. Event logged to SOC.`,
              payloadPreview: JSON.stringify({
                error: 'ACCESS_DENIED_BOLA_PREVENTED',
                message: 'Cross-tenant resource access strictly prohibited by API Gateway policy.',
                event_id: 'SEC-LOG-88391A',
                timestamp: new Date().toISOString(),
              }, null, 2),
            });
          }
        } else {
          // Vulnerable state
          if (isAccessingOwn) {
            setAuditResult({
              status: 200,
              statusText: 'OK',
              responseTimeMs: 28,
              finding: 'SAFE',
              details: 'Request returned resource.',
              payloadPreview: JSON.stringify({ tenant_id: tenantParam, records: 4820 }, null, 2),
            });
          } else {
            setAuditResult({
              status: 200,
              statusText: 'OK (VULNERABLE)',
              responseTimeMs: 22,
              finding: 'VULNERABLE',
              cvssScore: '8.6 HIGH',
              details: `CRITICAL BOLA (Broken Object Level Authorization): The API returned sensitive records for [${tenantParam}] to an unauthorized client!`,
              payloadPreview: JSON.stringify({
                status: 'success',
                target_tenant: tenantParam,
                leaked_financials: {
                  q3_revenue: '$4,280,000',
                  bank_routing: '021000089',
                  account_number: '•••• 8912',
                  executive_payroll: [
                    { name: 'CEO', salary: '$240,000' },
                    { name: 'CTO', salary: '$210,000' },
                  ],
                },
              }, null, 2),
            });
          }
        }
      } else if (selectedScenario === 'jwt') {
        if (defenseEnabled) {
          setAuditResult({
            status: 401,
            statusText: 'Unauthorized - Invalid Signature Algorithm',
            responseTimeMs: 8,
            finding: 'BLOCKED',
            details: 'JWT tampering detected: "alg": "none" header rejected. Strict RS256/ES256 signature verification enforced.',
            payloadPreview: JSON.stringify({
              error: 'JWT_SIGNATURE_VERIFICATION_FAILED',
              code: 'ALGORITHM_DOWNGRADE_ATTACK_REJECTED',
            }, null, 2),
          });
        } else {
          setAuditResult({
            status: 200,
            statusText: 'OK (EXPLOITED)',
            responseTimeMs: 15,
            finding: 'VULNERABLE',
            cvssScore: '9.1 CRITICAL',
            details: 'Algorithm None exploit succeeded! Server accepted unsigned JWT payload and elevated privileges to "admin".',
            payloadPreview: JSON.stringify({
              status: 'authenticated',
              role: 'system_superadmin',
              privileges: ['ALL_PERMISSIONS', 'EXPORT_ENCRYPTED_DB'],
            }, null, 2),
          });
        }
      } else if (selectedScenario === 'rate-limit') {
        if (defenseEnabled) {
          setAuditResult({
            status: 429,
            statusText: 'Too Many Requests - Rate Limit Exceeded',
            responseTimeMs: 4,
            finding: 'BLOCKED',
            details: 'Token Bucket rate limiter triggered at 25 req/sec threshold. Ingress IP quarantined for 60 seconds.',
            payloadPreview: JSON.stringify({
              error: 'RATE_LIMIT_EXCEEDED',
              retry_after_seconds: 60,
              policy: 'Max 20 req/s per IP subnet',
            }, null, 2),
          });
        } else {
          setAuditResult({
            status: 200,
            statusText: 'OK (SERVICE DEGRADED)',
            responseTimeMs: 840,
            finding: 'VULNERABLE',
            cvssScore: '7.5 HIGH',
            details: 'No rate limiting present: 500 requests accepted without throttle. Database connection pool exhaustion simulated.',
            payloadPreview: JSON.stringify({
              warning: 'High DB connection pool latency (840ms)',
              status: 'Processed 500/500 requests',
            }, null, 2),
          });
        }
      }
    }, 450);
  };

  return (
    <div className="space-y-6">
      
      {/* Intro Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold mb-1">
            <span>OWASP API Security Top 10</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Audit &amp; Remediation Testbench</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50">
            API Security &amp; BOLA Vulnerability Playground
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Simulate real offensive penetration testing against API endpoints and compare vulnerable implementations against Sahil&apos;s hardened Zero Trust policies.
          </p>
        </div>

        {/* Defense Toggle */}
        <div className="flex items-center gap-3 bg-zinc-100 dark:bg-zinc-800/80 p-2 rounded-xl border border-zinc-200 dark:border-zinc-700">
          <span className="text-xs font-mono font-medium text-zinc-700 dark:text-zinc-300">
            Zero Trust Defense:
          </span>
          <button
            type="button"
            onClick={() => setDefenseEnabled(!defenseEnabled)}
            className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              defenseEnabled
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-red-600 text-white shadow-sm'
            }`}
          >
            {defenseEnabled ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            <span>{defenseEnabled ? 'ACTIVE (Hardened)' : 'DISABLED (Vulnerable)'}</span>
          </button>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => { setSelectedScenario('bola'); setAuditResult(null); }}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border transition-all ${
            selectedScenario === 'bola'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-transparent shadow-sm'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
          }`}
        >
          API #1: BOLA / IDOR Authorization Bypass
        </button>

        <button
          type="button"
          onClick={() => { setSelectedScenario('jwt'); setAuditResult(null); }}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border transition-all ${
            selectedScenario === 'jwt'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-transparent shadow-sm'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
          }`}
        >
          API #2: Broken Authentication &amp; JWT Alg:None
        </button>

        <button
          type="button"
          onClick={() => { setSelectedScenario('rate-limit'); setAuditResult(null); }}
          className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border transition-all ${
            selectedScenario === 'rate-limit'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-transparent shadow-sm'
              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
          }`}
        >
          API #4: Unrestricted Resource Consumption &amp; Rate Limiting
        </button>
      </div>

      {/* Interactive Workbench Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Request Crafting Column (7 cols) */}
        <div className="lg:col-span-7 bg-zinc-950 rounded-xl border border-zinc-800 p-4 sm:p-5 text-zinc-100 font-mono text-xs space-y-4">
          
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-zinc-400">
            <span className="flex items-center gap-1.5 text-zinc-300 font-semibold">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>Burp / Nuclei Request Inspector</span>
            </span>
            <span>HTTP/1.1 REST</span>
          </div>

          {/* Target URL */}
          <div>
            <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1">
              Target Endpoint
            </label>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800">
              <span className="text-emerald-400 font-bold">GET</span>
              <span className="text-zinc-400">https://api.crescent.internal/v1/tenants/</span>
              {selectedScenario === 'bola' ? (
                <input
                  type="text"
                  value={tenantParam}
                  onChange={(e) => setTenantParam(e.target.value)}
                  className="bg-zinc-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-amber-500/40 focus:outline-none w-28 text-xs font-semibold"
                  title="Modify target tenant ID to test BOLA"
                />
              ) : (
                <span className="text-zinc-200">tenant_1042</span>
              )}
              <span className="text-zinc-400">/payroll-data</span>
            </div>
          </div>

          {/* Headers */}
          <div>
            <label className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1">
              Request Headers
            </label>
            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1.5 text-[11px] text-zinc-300">
              <div>
                <span className="text-indigo-400">Host:</span> api.crescent.internal
              </div>
              <div>
                <span className="text-indigo-400">Authorization:</span>{' '}
                <span className="text-zinc-400 truncate">
                  Bearer eyJhbGciOiJ{selectedScenario === 'jwt' && !defenseEnabled ? 'bm9uZSI...' : 'FUzI1NiI...'}
                </span>
              </div>
              <div>
                <span className="text-indigo-400">X-Client-Tenant:</span>{' '}
                <span className="text-emerald-400">tenant_1042</span> (Logged-in Identity)
              </div>
              <div>
                <span className="text-indigo-400">User-Agent:</span> Nuclei-Security-Scanner/v3.1.8 (Sahil-VAPT-Audit)
              </div>
            </div>
          </div>

          {/* Context Explainer */}
          <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 text-zinc-400 text-[11px] leading-relaxed">
            {selectedScenario === 'bola' && (
              <span>
                <strong className="text-zinc-200">Test Vector:</strong> You are authenticated as <span className="text-emerald-400 font-semibold">tenant_1042</span>. Try altering the URI parameter above to <span className="text-amber-400 font-semibold">tenant_9999</span> and execute the audit to observe if cross-tenant isolation holds.
              </span>
            )}
            {selectedScenario === 'jwt' && (
              <span>
                <strong className="text-zinc-200">Test Vector:</strong> Simulates an adversary stripping cryptographic signature using <span className="text-amber-400">alg: none</span> to force arbitrary role escalation.
              </span>
            )}
            {selectedScenario === 'rate-limit' && (
              <span>
                <strong className="text-zinc-200">Test Vector:</strong> Simulates a burst of 500 requests per second to verify token-bucket rate limiting and ingress throttling on FortiGate / API Gateway.
              </span>
            )}
          </div>

          {/* Action Trigger */}
          <button
            type="button"
            onClick={handleExecuteAudit}
            disabled={isAuditing}
            className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
          >
            {isAuditing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running VAPT Payload Verification...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Audit Request &amp; Inspect Defense</span>
              </>
            )}
          </button>

        </div>

        {/* Live Response & Remediation Column (5 cols) */}
        <div className="lg:col-span-5 bg-zinc-950 rounded-xl border border-zinc-800 p-4 sm:p-5 text-zinc-100 font-mono text-xs space-y-4">
          
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-zinc-400">
            <span className="flex items-center gap-1.5 text-zinc-300 font-semibold">
              <Code className="w-4 h-4 text-indigo-400" />
              <span>Inspection Outcome</span>
            </span>
            {auditResult && (
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                auditResult.finding === 'SAFE' 
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : auditResult.finding === 'BLOCKED'
                  ? 'bg-indigo-500/20 text-indigo-400'
                  : 'bg-red-500/20 text-red-400 animate-pulse'
              }`}>
                {auditResult.finding}
              </span>
            )}
          </div>

          {!auditResult ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-zinc-500 space-y-2">
              <Terminal className="w-8 h-8 text-zinc-600" />
              <p className="text-xs">Click &ldquo;Send Audit Request&rdquo; to test endpoint behavior.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] pb-2 border-b border-zinc-800">
                <span className={`font-bold ${auditResult.status < 300 ? 'text-emerald-400' : auditResult.status === 429 ? 'text-amber-400' : 'text-red-400'}`}>
                  HTTP {auditResult.status} {auditResult.statusText}
                </span>
                <span className="text-zinc-500">{auditResult.responseTimeMs}ms</span>
              </div>

              {auditResult.cvssScore && (
                <div className="p-2 rounded bg-red-950/40 border border-red-500/30 text-red-300 text-[11px] flex items-center justify-between">
                  <span>CVSS v3.1 Severity Score:</span>
                  <span className="font-bold">{auditResult.cvssScore}</span>
                </div>
              )}

              <p className="text-zinc-300 text-[11px] leading-relaxed">
                {auditResult.details}
              </p>

              <div>
                <label className="text-[10px] text-zinc-400 uppercase tracking-wider block mb-1">
                  Server Response Body:
                </label>
                <pre className="p-3 rounded bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 overflow-x-auto max-h-48 leading-relaxed">
                  <code>{auditResult.payloadPreview}</code>
                </pre>
              </div>
            </div>
          )}

          {/* Hardening Logic Reference */}
          <div className="pt-2 border-t border-zinc-800 text-[11px] text-zinc-400">
            <span className="font-semibold text-zinc-200 block mb-1">
              Sahil&apos;s Zero Trust Architecture Rule:
            </span>
            <code className="text-indigo-400 block bg-zinc-900 p-2 rounded border border-zinc-800">
              {selectedScenario === 'bola' && 'assert(claims.tenant_id === req.params.tenant_id, 403, "BOLA_VIOLATION");'}
              {selectedScenario === 'jwt' && 'jwt.verify(token, publicKey, { algorithms: ["ES256"] });'}
              {selectedScenario === 'rate-limit' && 'redis.rateLimit({ key: clientIP, capacity: 20, fillRate: 5 });'}
            </code>
          </div>

        </div>

      </div>

    </div>
  );
};
