import React, { useState } from 'react';
import { 
  Trophy, 
  Terminal, 
  Key, 
  ShieldCheck, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  Unlock, 
  Lock, 
  Sparkles, 
  ArrowRight, 
  Copy, 
  Check, 
  RotateCcw,
  Flame,
  Award
} from 'lucide-react';

export const MiniCTFSandbox: React.FC = () => {
  const [currentStage, setCurrentStage] = useState<number>(1);
  const [stage1Input, setStage1Input] = useState<string>('');
  const [stage1Error, setStage1Error] = useState<string | null>(null);
  const [showHint1, setShowHint1] = useState<boolean>(false);

  // Stage 2 state (JWT Role Escalation)
  const [jwtRole, setJwtRole] = useState<string>('viewer');
  const [jwtAlg, setJwtAlg] = useState<string>('none');
  const [stage2Error, setStage2Error] = useState<string | null>(null);
  const [showHint2, setShowHint2] = useState<boolean>(false);

  // Stage 3 state (SQLi / Logic Bypass)
  const [stage3Input, setStage3Input] = useState<string>('');
  const [stage3Error, setStage3Error] = useState<string | null>(null);
  const [showHint3, setShowHint3] = useState<boolean>(false);

  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [copiedInvite, setCopiedInvite] = useState<boolean>(false);

  // Stage 1 Verification (Decodes Base64: U2FoaWxTZWN1cml0eVZhdWx0MjAyNg==)
  const handleVerifyStage1 = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = stage1Input.trim().toLowerCase();
    if (clean === 'sahilsecurityvault2026' || clean === 'sahil security vault 2026' || clean === 'sahilsecurityvault') {
      setStage1Error(null);
      setCurrentStage(2);
    } else {
      setStage1Error('Incorrect decrypted payload! Check Base64 string decoding.');
    }
  };

  // Stage 2 Verification (JWT Privilege Escalation)
  const handleVerifyStage2 = () => {
    if (jwtRole === 'security_architect' || jwtRole === 'admin') {
      setStage2Error(null);
      setCurrentStage(3);
    } else {
      setStage2Error('Privilege not escalated! Change the role claim from "viewer" to "security_architect" or "admin".');
    }
  };

  // Stage 3 Verification (SQL Injection / Logic bypass)
  const handleVerifyStage3 = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = stage3Input.trim().toLowerCase();
    const validBypasses = [
      "' or '1'='1",
      "' or 1=1--",
      "admin' --",
      "admin' #",
      "admin'/*",
      "' or 'a'='a",
      "' or true--"
    ];

    const hasBypass = validBypasses.some((pattern) => clean.includes(pattern)) || 
                      (clean.includes("'") && (clean.includes("or") || clean.includes("--")));

    if (hasBypass) {
      setStage3Error(null);
      setIsCompleted(true);
      setCurrentStage(4);
    } else {
      setStage3Error("Auth query did not resolve to TRUE! Try a classic SQL injection tautology like: ' OR '1'='1");
    }
  };

  const handleResetCTF = () => {
    setCurrentStage(1);
    setStage1Input('');
    setStage1Error(null);
    setShowHint1(false);
    setJwtRole('viewer');
    setJwtAlg('none');
    setStage2Error(null);
    setShowHint2(false);
    setStage3Input('');
    setStage3Error(null);
    setShowHint3(false);
    setIsCompleted(false);
  };

  const handleCopyInterviewInvite = () => {
    const text = `Hi Sahil, I completed your ethical hacking portfolio CTF challenge ("Hack Sahil's Vault")! I'd love to connect with you regarding a Security Architect / VAPT opportunity. Let's schedule a chat: mahadiksahil17@gmail.com`;
    navigator.clipboard.writeText(text);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  return (
    <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 sm:p-7 shadow-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Trophy className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase tracking-wider font-mono font-bold text-amber-600 dark:text-amber-400">
              Feature 3 • Interactive Ethical Hacking Mini-CTF
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
            &quot;Hack Sahil&apos;s Vault&quot; — 3-Stage Security Sandbox
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            Test your offensive security intuition or recruiter curiosity! Complete 3 micro-challenges in crypto, JWT token tampering, and logic bypass to unlock Sahil&apos;s exclusive Whitehat Recruiter Pass.
          </p>
        </div>

        <button
          onClick={handleResetCTF}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors cursor-pointer self-start md:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-500" />
          <span>Reset Challenge</span>
        </button>
      </div>

      {/* Progress Stepper */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { num: 1, title: 'Stage 1: Packet Decrypt', desc: 'Base64 Cryptanalysis' },
          { num: 2, title: 'Stage 2: JWT Tampering', desc: 'Privilege Escalation' },
          { num: 3, title: 'Stage 3: Logic Bypass', desc: 'SQLi Vault Exploit' },
        ].map((s) => {
          const isActive = currentStage === s.num;
          const isDone = currentStage > s.num || isCompleted;

          return (
            <div
              key={s.num}
              className={`p-3 rounded-xl border text-xs transition-all ${
                isDone
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900 dark:text-emerald-300'
                  : isActive
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-900 dark:text-amber-200 shadow-sm'
                  : 'bg-zinc-50 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800 text-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono font-bold">STAGE {s.num}</span>
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : isActive ? (
                  <Unlock className="w-4 h-4 text-amber-500 animate-bounce" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-zinc-400" />
                )}
              </div>
              <p className="font-semibold truncate">{s.title}</p>
              <p className="text-[10px] text-zinc-500 font-mono truncate">{s.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Challenge Stage Body */}
      <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono">
        {/* Stage 1 */}
        {currentStage === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="text-xs text-amber-400 font-bold flex items-center gap-1.5">
                <Terminal className="w-4 h-4" />
                STAGE 1: INTERCEPTED NETWORK PACKET DECRYPTION
              </span>
              <button
                onClick={() => setShowHint1(!showHint1)}
                className="text-xs text-zinc-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHint1 ? 'Hide Hint' : 'Need Hint?'}
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Wireshark intercepted this encoded payload from an unauthorized port 8080 probe:
            </p>

            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-300 text-xs sm:text-sm select-all">
              U2FoaWxTZWN1cml0eVZhdWx0MjAyNg==
            </div>

            {showHint1 && (
              <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-600/30 text-amber-200 text-xs">
                💡 <strong>Hint:</strong> This is a standard Base64 encoded string. Decoding it yields: <code>SahilSecurityVault2026</code>
              </div>
            )}

            <form onSubmit={handleVerifyStage1} className="space-y-3 pt-2">
              <label className="block text-xs text-zinc-400">
                Enter the plaintext decrypted password:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={stage1Input}
                  onChange={(e) => setStage1Input(e.target.value)}
                  placeholder="e.g. SahilSecurityVault2026"
                  className="flex-1 px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 focus:outline-hidden focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>SUBMIT KEY</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {stage1Error && (
                <p className="text-xs text-red-400 flex items-center gap-1 pt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {stage1Error}
                </p>
              )}
            </form>
          </div>
        )}

        {/* Stage 2 */}
        {currentStage === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="text-xs text-indigo-400 font-bold flex items-center gap-1.5">
                <Key className="w-4 h-4" />
                STAGE 2: JSON WEB TOKEN (JWT) PRIVILEGE ESCALATION
              </span>
              <button
                onClick={() => setShowHint2(!showHint2)}
                className="text-xs text-zinc-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHint2 ? 'Hide Hint' : 'Need Hint?'}
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              The internal API issues unsigned JWT tokens with flawed role authorization logic. Escalate your token claim to bypass the perimeter firewall!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 uppercase block mb-1">JWT HEADER</span>
                <pre className="text-red-400">{`{\n  "alg": "${jwtAlg}",\n  "typ": "JWT"\n}`}</pre>
              </div>

              <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="text-[10px] text-zinc-500 uppercase block mb-1">JWT PAYLOAD (EDIT CLAIM)</span>
                <pre className="text-indigo-300">{`{\n  "user": "recruiter_guest",\n  "role": "${jwtRole}"\n}`}</pre>
              </div>
            </div>

            {showHint2 && (
              <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-600/30 text-indigo-200 text-xs">
                💡 <strong>Hint:</strong> Select role <code>security_architect</code> or <code>admin</code> from the role selector below to escalate privileges!
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400">Escalate Role To:</span>
                <select
                  value={jwtRole}
                  onChange={(e) => setJwtRole(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-amber-300 font-mono focus:outline-hidden"
                >
                  <option value="viewer">viewer (Unprivileged)</option>
                  <option value="guest">guest</option>
                  <option value="security_architect">security_architect (Target)</option>
                  <option value="admin">admin (Full Root)</option>
                </select>
              </div>

              <button
                onClick={handleVerifyStage2}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ml-auto shadow-md"
              >
                <span>FORGE TOKEN</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {stage2Error && (
              <p className="text-xs text-red-400 flex items-center gap-1 pt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {stage2Error}
              </p>
            )}
          </div>
        )}

        {/* Stage 3 */}
        {currentStage === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                <Unlock className="w-4 h-4" />
                STAGE 3: PRIVILEGED VAULT SQL LOGIC BYPASS
              </span>
              <button
                onClick={() => setShowHint3(!showHint3)}
                className="text-xs text-zinc-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHint3 ? 'Hide Hint' : 'Need Hint?'}
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Final barrier: The vault backend executes an unparameterized dynamic SQL query:
            </p>

            <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
              <code className="text-indigo-400">SELECT * FROM vault_credentials WHERE username = </code>
              <code className="text-amber-400">&apos;{stage3Input || '&lt;input&gt;'}&apos;</code>
              <code className="text-indigo-400"> AND access_level = &apos;RESTRICTED&apos;</code>
            </div>

            {showHint3 && (
              <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-600/30 text-emerald-200 text-xs">
                💡 <strong>Hint:</strong> Inject a SQL tautology to force the query to evaluate true, e.g.: <code>&apos; OR &apos;1&apos;=&apos;1</code> or <code>admin&apos; --</code>
              </div>
            )}

            <form onSubmit={handleVerifyStage3} className="space-y-3 pt-2">
              <label className="block text-xs text-zinc-400">
                Input your SQL injection payload into the username parameter:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={stage3Input}
                  onChange={(e) => setStage3Input(e.target.value)}
                  placeholder="e.g. ' OR '1'='1"
                  className="flex-1 px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 focus:outline-hidden focus:border-emerald-500 font-mono"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <span>BREACH VAULT</span>
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>

              {stage3Error && (
                <p className="text-xs text-red-400 flex items-center gap-1 pt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {stage3Error}
                </p>
              )}
            </form>
          </div>
        )}

        {/* Challenge Completed / Success Certificate */}
        {isCompleted && (
          <div className="py-4 space-y-5 animate-in fade-in zoom-in duration-300">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-zinc-900 border border-emerald-500/50 shadow-2xl text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <Award className="w-8 h-8" />
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-700/50">
                  FLAG CAPTURED • ACCESS GRANTED
                </span>
                <h4 className="text-xl sm:text-2xl font-bold text-white mt-2">
                  Vault Unlocked: Elite Whitehat Recruiter Pass
                </h4>
                <p className="text-xs text-zinc-300 max-w-lg mx-auto mt-1">
                  Congratulations! You conquered all 3 stages of Sahil Mahadik&apos;s security architecture challenge.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-zinc-700 text-left text-xs space-y-1.5 max-w-md mx-auto">
                <div className="flex justify-between text-zinc-400">
                  <span>Candidate:</span>
                  <span className="text-white font-semibold">Sahil Sandeep Mahadik</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Credentials:</span>
                  <span className="text-emerald-400 font-semibold">Security Architect • Network Specialist</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Direct Priority Email:</span>
                  <span className="text-indigo-400 font-mono">mahadiksahil17@gmail.com</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  onClick={handleCopyInterviewInvite}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>INVITE MESSAGE COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>COPY FAST-TRACK INTERVIEW MESSAGE</span>
                    </>
                  )}
                </button>

                <a
                  href="mailto:mahadiksahil17@gmail.com?subject=Interview%20Invitation%20-%20Security%20Architect%20Role%20(CTF%20Winner)&body=Hi%20Sahil,%20I%20completed%20your%20portfolio%20ethical%20hacking%20CTF%20and%20would%20love%20to%20discuss%20an%20opportunity%20with%20you!"
                  className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs flex items-center gap-2 border border-zinc-700 transition-colors"
                >
                  <span>Direct Email Sahil</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
