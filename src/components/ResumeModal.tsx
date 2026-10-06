import React, { useEffect, useState } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  ExternalLink, 
  Mail, 
  MapPin, 
  Phone,
  Copy, 
  Check,
  ShieldCheck,
  Briefcase,
  GraduationCap,
  Wrench,
  Award,
  FileText,
  Eye,
  Code2
} from 'lucide-react';
import { ProfileData, Experience, Certification, Education, SkillCategory } from '../types';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ProfileData;
  experiences: Experience[];
  certifications: Certification[];
  education: Education[];
  skillCategories: SkillCategory[];
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  profile,
  experiences,
  certifications,
  education,
  skillCategories,
}) => {
  const [copiedText, setCopiedText] = useState(false);
  const [viewMode, setViewMode] = useState<'sheet' | 'preview'>('sheet');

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

  const handlePrint = () => {
    window.print();
  };

  const handleCopyPlainText = () => {
    const text = `
SAHIL SANDEEP MAHADIK
• Mumbai, India • +91 8652671098 • mahadiksahil17@gmail.com
• linkedin.com/in/sahil-sandeep-mahadik-56b646166 • github.com/Sahil98677
• DOB - 31st DEC 2001

SUMMARY
Security Architect & IT Specialist with comprehensive experience in enterprise network monitoring, vulnerability assessment (VAPT), and incident triage. Proven track record deploying Zero Trust architectures, FortiGate & SonicWall firewalls, AI-driven SecOps (CyCraft), and continuous infrastructure health monitoring (PRTG/MRTG). Skilled in OWASP Top 10, API security testing, routing protocols (OSPF, EIGRP), and SOC operations.

PROFESSIONAL EXPERIENCE
Security Architect, Crescent Technologies, Mumbai, India (March 2026 – Current)
- Enforced Zero Trust network access models, micro-segmentation, and enterprise perimeter defenses.
- Conducted Vulnerability Assessment & Penetration Testing (VAPT) across API gateways and web assets against OWASP Top 10 using Burp Suite, Nuclei, and Nessus.
- Configured and hardened next-generation firewalls including FortiGate and SonicWall with granular traffic inspection policies.
- Integrated AI-based security products (CyCraft autonomous SecOps / ASM / EDR) and author automated SOC incident response playbooks.
- Evaluated enterprise routing policies, switch topologies, and firewall rule bases to ensure robust defense-in-depth posture.

Network Engineer, Allied Global Pvt. Ltd., Mumbai, India (Nov 2024 – Feb 2026)
- Supervised 24/7 multi-site network operations using PRTG and MRTG, ensuring 99.9% uptime and proactive threshold alerting.
- Delivered L1/L2 incident resolution for packet loss, link flapping, circuit degradation, and hardware anomalies within strict SLAs.
- Configured Huawei enterprise switches, VLAN segmentation, NAT, ACL security, and dynamic routing (OSPF, EIGRP, RIP).
- Performed deep packet analysis with Wireshark to diagnose protocol anomalies and coordinated with telecom vendors for rapid line restoration.

OPEN-SOURCE PROJECTS & ENGINEERING
Contextual Threat Modeler (CTM) — github.com/Sahil98677/Contextual-Threat-Modeler
- Engineered 1st open-source AI threat modeling tool generating code-grounded STRIDE threat models, Data Flow Diagrams (DFDs), and risk registries with concrete source file and line-number evidence.
- Implemented adversarial verification pass, contextual exposure & data sensitivity scoring, Docker deployment, and multi-model LLM integration.

EDUCATION
B.E. Electronics and Telecommunication Engineering
Mumbai University — Bharati Vidyapeeth College of Engineering, Navi Mumbai
• CGPA: 6.63/10

Diploma in Electronics and Telecommunication Engineering
Maharashtra State Board of Technical Education — Vidyalankar Polytechnic, Wadala
• 91.29% (Distinction)

TECHNICAL SKILLS & COMPETENCIES
Cyber Security: Vulnerability Assessment (VAPT), OWASP Top 10, API Security Testing, SOC Operations, Threat Hunting
Networking: TCP/IP, OSI Model, Routing & Switching, VLANs, NAT, ACL Security, Huawei Switches, FortiGate, SonicWall
Tools: Nessus, Nmap, Burp Suite Professional, Wireshark, Nuclei, PRTG Network Monitor, MRTG

CERTIFICATIONS
Certified Ethical Hacker (CEHv13) - Credential ID ECC4169783052
Certified API Hacking Junior (CAPIJ) - Credential ID pGOF1lV6
Cybersecurity Program v5.0 - Credential ID TN47717
    `.trim();

    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const pdfUrl = '/assets/Sahil_Sandeep_Mahadik_Resume_Updated.pdf';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-4xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300/80 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sticky Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-zinc-300/80 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/90 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              1-PAGE RESUME
            </span>
            <span className="text-xs text-zinc-600 dark:text-zinc-400 hidden sm:inline">
              Verified Single Page • No Empty Pages
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* View Switcher */}
            <div className="flex items-center bg-zinc-200 dark:bg-zinc-800 p-0.5 rounded-lg mr-1 text-xs">
              <button
                onClick={() => setViewMode('sheet')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                  viewMode === 'sheet'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Single Sheet</span>
              </button>
              <button
                onClick={() => setViewMode('preview')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                  viewMode === 'preview'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>PDF Preview</span>
              </button>
            </div>

            {/* Direct Download Button */}
            <a
              href={pdfUrl}
              download="Sahil_Sandeep_Mahadik_Resume.pdf"
              className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-500 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              title="Download 1-Page PDF directly"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">PDF</span>
            </a>

            {/* Copy Plain Text */}
            <button
              onClick={handleCopyPlainText}
              className="px-2.5 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-300 bg-zinc-200/90 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1 cursor-pointer"
              title="Copy formatted plain text"
            >
              {copiedText ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                  <span className="hidden sm:inline">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy Text</span>
                </>
              )}
            </button>

            {/* Print / Save PDF */}
            <button
              onClick={handlePrint}
              id="btn-print-cv"
              className="px-3 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Print clean 1-page document"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print / Save</span>
            </button>

            {/* Close */}
            <button
              onClick={onClose}
              className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Close resume viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {viewMode === 'preview' ? (
          <div className="flex-1 flex flex-col bg-zinc-200 dark:bg-zinc-950 p-4 min-h-[500px]">
            <div className="flex items-center justify-between mb-3 px-1 text-xs text-zinc-600 dark:text-zinc-400">
              <span className="font-mono">Document: Sahil_Sandeep_Mahadik_Resume_Updated.pdf (1 Page)</span>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>Open in Full Browser Tab</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex-1 w-full bg-white rounded-xl shadow-lg overflow-hidden border border-zinc-300 dark:border-zinc-800 flex items-center justify-center min-h-[520px]">
              <object
                data={pdfUrl}
                type="application/pdf"
                className="w-full h-full min-h-[560px]"
              >
                <div className="p-8 text-center space-y-4">
                  <FileText className="w-12 h-12 mx-auto text-zinc-400" />
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    PDF preview is ready. You can download or view it directly in your browser tab.
                  </p>
                  <a
                    href={pdfUrl}
                    download="Sahil_Sandeep_Mahadik_Resume.pdf"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download 1-Page PDF</span>
                  </a>
                </div>
              </object>
            </div>
          </div>
        ) : (
          /* Calibrated 1-Page Print Canvas - strictly avoids any 2nd page spill */
          <div className="p-4 sm:p-8 md:p-10 overflow-y-auto bg-zinc-100 dark:bg-zinc-950 print:bg-white print:p-0 print:overflow-visible">
            <div className="resume-single-page max-w-3xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-sm p-6 sm:p-8 space-y-4 text-zinc-900 dark:text-zinc-100 font-sans print:border-none print:shadow-none print:rounded-none print:p-0 print:space-y-3.5 print:max-w-none print:bg-white print:text-zinc-950">
              
              {/* Header Block */}
              <div className="text-center pb-3 border-b border-zinc-200 dark:border-zinc-800 space-y-1.5 print:pb-2.5 print:space-y-1">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-wider uppercase text-zinc-950 dark:text-zinc-50 print:text-xl print:text-black">
                  {profile.name}
                </h1>

                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs text-zinc-700 dark:text-zinc-300 print:text-zinc-800">
                  <span>Mumbai, India</span>
                  <span>•</span>
                  <a 
                    href={`tel:${profile.phone ? profile.phone.replace(/\s+/g, '') : '+918652671098'}`}
                    className="hover:underline font-mono"
                  >
                    {profile.phone || '+91 8652671098'}
                  </a>
                  <span>•</span>
                  <a 
                    href={`mailto:${profile.email}`}
                    className="hover:underline font-mono text-indigo-600 dark:text-indigo-400 print:text-black"
                  >
                    {profile.email}
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs text-zinc-600 dark:text-zinc-400 print:text-zinc-700 font-mono">
                  {profile.socialLinks.linkedin && (
                    <a
                      href={profile.socialLinks.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline text-indigo-600 dark:text-indigo-400 print:text-zinc-800 flex items-center gap-1"
                    >
                      <span>linkedin.com/in/sahil-sandeep-mahadik-56b646166</span>
                      <ExternalLink className="w-2.5 h-2.5 inline print:hidden" />
                    </a>
                  )}
                  <span>•</span>
                  {profile.socialLinks.github && (
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline text-indigo-600 dark:text-indigo-400 print:text-zinc-800 flex items-center gap-1"
                    >
                      <span>github.com/Sahil98677</span>
                      <ExternalLink className="w-2.5 h-2.5 inline print:hidden" />
                    </a>
                  )}
                  {profile.dob && (
                    <>
                      <span>•</span>
                      <span>DOB: {profile.dob}</span>
                    </>
                  )}
                </div>
              </div>

              {/* SUMMARY */}
              <div className="space-y-1 print:space-y-0.5">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 pb-0.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 print:text-black print:border-zinc-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 print:hidden" />
                  <span>PROFESSIONAL SUMMARY</span>
                </h2>
                <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed print:text-[8pt] print:leading-snug print:text-zinc-800">
                  Security Architect & IT Specialist with comprehensive experience in enterprise network monitoring, vulnerability assessment (VAPT), and incident triage. Proven track record deploying Zero Trust architectures, FortiGate & SonicWall firewalls, AI-driven SecOps (CyCraft), and continuous infrastructure health monitoring (PRTG/MRTG). Skilled in OWASP Top 10, API security testing, routing protocols (OSPF, EIGRP), and SOC operations.
                </p>
              </div>

              {/* PROFESSIONAL EXPERIENCE */}
              <div className="space-y-2 print:space-y-1.5">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 pb-0.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 print:text-black print:border-zinc-300">
                  <Briefcase className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 print:hidden" />
                  <span>PROFESSIONAL EXPERIENCE</span>
                </h2>
                
                <div className="space-y-3 print:space-y-2">
                  {/* Job 1 */}
                  <div className="space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 print:text-[8.5pt] print:text-black">
                        Security Architect, <span className="font-semibold text-zinc-800 dark:text-zinc-200">Crescent Technologies</span> <span className="text-zinc-500 font-normal">— Mumbai, India</span>
                      </h3>
                      <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 font-medium print:text-[7.5pt]">
                        March 2026 – Present
                      </span>
                    </div>

                    <ul className="space-y-1 pl-1 print:space-y-0.5">
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Architect and deploy Zero Trust access control models, network micro-segmentation, and enterprise perimeter defenses.</span>
                      </li>
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Conduct Vulnerability Assessment and Penetration Testing (VAPT) across API gateways and web assets against OWASP Top 10 using Burp Suite, Nuclei, and Nessus.</span>
                      </li>
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Configure and harden next-generation firewalls including FortiGate and SonicWall with granular traffic inspection policies.</span>
                      </li>
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Integrate AI-based security products (CyCraft autonomous SecOps / ASM / EDR) and author automated SOC incident response playbooks.</span>
                      </li>
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Evaluate enterprise routing policies, switch topologies, and firewall rule bases to ensure robust defense-in-depth posture.</span>
                      </li>
                    </ul>
                  </div>

                  {/* Job 2 */}
                  <div className="space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 print:text-[8.5pt] print:text-black">
                        Network Engineer, <span className="font-semibold text-zinc-800 dark:text-zinc-200">Allied Global Pvt. Ltd.</span> <span className="text-zinc-500 font-normal">— Mumbai, India</span>
                      </h3>
                      <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 font-medium print:text-[7.5pt]">
                        Nov 2024 – Feb 2026
                      </span>
                    </div>

                    <ul className="space-y-1 pl-1 print:space-y-0.5">
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Supervised 24/7 multi-site network operations using PRTG and MRTG, ensuring 99.9% uptime and proactive threshold alerting.</span>
                      </li>
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Delivered L1/L2 incident resolution for packet loss, link flapping, circuit degradation, and hardware anomalies within strict SLAs.</span>
                      </li>
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Configured Huawei enterprise switches, VLAN segmentation, NAT, ACL security, and dynamic routing (OSPF, EIGRP, RIP).</span>
                      </li>
                      <li className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                        <span className="text-zinc-400 font-bold">•</span>
                        <span>Performed deep packet analysis with Wireshark to diagnose protocol anomalies and coordinated with telecom vendors for rapid line restoration.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* OPEN-SOURCE PROJECTS & CONTRIBUTIONS */}
              <div className="space-y-1.5 print:space-y-1">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 pb-0.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 print:text-black print:border-zinc-300">
                  <Code2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 print:hidden" />
                  <span>OPEN-SOURCE CONTRIBUTIONS & KEY PROJECTS</span>
                </h2>
                <div className="p-2 rounded bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 print:border print:border-zinc-200 print:bg-transparent print:p-1.5 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 print:text-[8.5pt] print:text-black flex items-center gap-1.5">
                      <span>Contextual Threat Modeler (CTM)</span>
                      <a 
                        href="https://github.com/Sahil98677/Contextual-Threat-Modeler" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 hover:underline print:text-black flex items-center gap-0.5"
                      >
                        <span>github.com/Sahil98677/Contextual-Threat-Modeler</span>
                        <ExternalLink className="w-2.5 h-2.5 print:hidden" />
                      </a>
                    </h3>
                    <span className="text-[10px] font-mono text-zinc-500 print:text-[7pt]">Open Source</span>
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 print:text-[7.8pt] print:leading-snug print:text-zinc-800">
                    Engineered the 1st open-source AI threat modeling tool that ingests codebases to produce STRIDE-flavored threat models, Data Flow Diagrams (DFDs), and risk registries with concrete source file and line-number evidence. Features adversarial verification passes, contextual exposure scoring, Docker deployment, and multi-model LLM integration.
                  </p>
                </div>
              </div>

              {/* EDUCATION */}
              <div className="space-y-1.5 print:space-y-1">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 pb-0.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 print:text-black print:border-zinc-300">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 print:hidden" />
                  <span>EDUCATION</span>
                </h2>

                <div className="space-y-2 print:space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between text-xs print:text-[8pt]">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 print:text-black">
                        B.E. in Electronics and Telecommunication Engineering
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400 ml-1.5">
                        — Mumbai University (Bharati Vidyapeeth College of Engineering)
                      </span>
                    </div>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-mono text-[11px] print:text-[7.5pt]">
                      CGPA: 6.63 / 10
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between text-xs print:text-[8pt]">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 print:text-black">
                        Diploma in Electronics and Telecommunication Engineering
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400 ml-1.5">
                        — Maharashtra State Board (Vidyalankar Polytechnic, Wadala)
                      </span>
                    </div>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 print:text-black font-mono text-[11px] print:text-[7.5pt]">
                      91.29% (Distinction)
                    </span>
                  </div>
                </div>
              </div>

              {/* TECHNICAL SKILLS */}
              <div className="space-y-1.5 print:space-y-1">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 pb-0.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 print:text-black print:border-zinc-300">
                  <Wrench className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 print:hidden" />
                  <span>TECHNICAL SKILLS & COMPETENCIES</span>
                </h2>

                <div className="space-y-1 text-xs print:text-[7.8pt] print:space-y-0.5">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 sm:w-44 shrink-0 print:text-black">
                      Cyber Security & VAPT:
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300 print:text-zinc-800">
                      Vulnerability Assessment (VAPT), OWASP Top 10, API Security Testing, SOC Operations, Threat Hunting
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 sm:w-44 shrink-0 print:text-black">
                      Networking & Firewalls:
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300 print:text-zinc-800">
                      TCP/IP, OSI Model, Routing & Switching, VLANs, NAT, ACL Security, Huawei Switches, FortiGate, SonicWall
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 sm:w-44 shrink-0 print:text-black">
                      Security & Monitoring Tools:
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300 print:text-zinc-800 font-mono text-[11px] print:text-[7.5pt]">
                      Nessus, Nmap, Burp Suite Professional, Wireshark, Nuclei, PRTG Network Monitor, MRTG
                    </span>
                  </div>
                </div>
              </div>

              {/* CERTIFICATIONS */}
              <div className="space-y-1.5 print:space-y-1">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 pb-0.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 print:text-black print:border-zinc-300">
                  <Award className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 print:hidden" />
                  <span>CERTIFICATIONS</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs print:grid-cols-3 print:gap-1.5 print:text-[7.5pt]">
                  {certifications.map((cert) => (
                    <div 
                      key={cert.id} 
                      className="p-2 rounded bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 print:border print:border-zinc-200 print:bg-transparent print:p-1.5"
                    >
                      <div className="font-bold text-zinc-900 dark:text-zinc-100 print:text-black">
                        {cert.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 print:text-[7pt]">
                        {cert.issuer}
                      </div>
                      {cert.credentialId && (
                        <div className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400 print:text-zinc-700 mt-0.5">
                          ID: {cert.credentialId}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};
