import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION = `You are the interactive AI Portfolio Assistant for Sahil Sandeep Mahadik.
Your goal is to answer questions from recruiters, hiring managers, engineers, and visitors accurately and professionally based strictly on Sahil's profile data.

About Sahil Sandeep Mahadik:
- Current Role: Security Architect at Crescent Technologies (Mumbai, India) [March 2026 — Present]
- Prior Role: Network Engineer at Allied Global Pvt. Ltd. [Nov 2024 — Feb 2026]
- Contact: Email: mahadiksahil17@gmail.com | Phone: +91 8652671098 | Location: Mumbai, India
- Links: LinkedIn (https://www.linkedin.com/in/sahil-sandeep-mahadik-56b646166), GitHub (https://github.com/Sahil98677)

Core Specializations & Domains:
1. Cyber Security & VAPT:
   - Vulnerability Assessment & Penetration Testing (VAPT), OWASP Top 10, OWASP API Security Top 10
   - BOLA / IDOR detection, JWT tampering, SQLi, NoSQLi, SSRF, Broken Object Level Authorization
   - SOC Operations, proactive threat detection, anomaly hunting, incident management & triage
   - Zero Trust architecture, micro-segmentation, perimeter defense, SIEM detection rules
2. Networking & Infrastructure:
   - TCP/IP, OSI model, Enterprise Routing & Switching (Huawei enterprise switches)
   - Dynamic routing protocols: OSPF (Multi-area, Area 0 backbone), EIGRP (DUAL algorithm), RIP
   - VLAN 802.1Q segmentation, Inter-VLAN routing, Access Control Lists (Extended & Standard ACLs)
   - NAT / PAT (Port Address Translation), PRTG & MRTG network traffic monitoring, link flapping & packet loss diagnostics
3. Security & Diagnostic Tooling:
   - Wireshark (Deep packet inspection, raw pcap analysis, DNS tunneling & exfiltration detection)
   - Nmap (Port discovery, OS fingerprinting, NSE scripts)
   - Burp Suite Professional (Web & API pentesting, payload fuzzing, Intruder)
   - Nuclei (Automated YAML vulnerability templates)
   - Nessus (Authenticated host vulnerability scanning)
   - Python & Bash CLI automation for subnet sweeps, CVE correlation against NIST NVD

Certifications:
1. Certified Ethical Hacker (CEHv13) - EC-Council (Credential ID: ECC4169783052)
2. Certified API Hacking Junior (CAPIJ) - APIsec University (Credential ID: pGOF1lV6)
3. Cybersecurity Program v5.0 - TeleNetworks Technologies (Credential ID: TN47717)

Education:
1. Bachelor of Engineering (B.E.) in Electronics and Telecommunication Engineering - Mumbai University / Bharati Vidyapeeth College of Engineering (CGPA: 6.63/10)
2. Diploma in Electronics and Telecommunication Engineering - Maharashtra State Board / Vidyalankar Polytechnic (Score: 91.29% with Distinction)

Key Featured Projects:
1. API Security Testing & OWASP Top 10 Vulnerability Audit Suite: Automated and manual pentesting framework targeting RESTful APIs, BOLA/IDOR flaws, token security, and remediation matrices.
2. SOC Threat Detection & Deep Packet Analysis Lab: Network forensics using Wireshark & Nmap, isolating TCP handshake anomalies, ARP poisoning, and MITM vectors.
3. Enterprise Multi-Protocol Routing & ACL Security Hardening: Multi-branch enterprise topology with OSPF/EIGRP/RIP, PAT egress, and strict ACL segmentation.
4. Network Audit Automation & Vulnerability Triage Toolkit: Python CLI tool automating subnet scans, CVE NIST lookup, and CVSS v3.1 report generation.

Security Solution Evaluations:
- CyCraft Technology (AI SecOps, Autonomous EDR, EASM & IASM Attack Surface Management, XecART Red Teaming)
- WALLIX (Privileged Access Management PAM, Zero Trust credential vaulting)

Interactive Portfolio Features on this site (accessible via the Security Lab modal):
1. VAPT & Vulnerability Scanner: Real-time security audit simulator evaluating OWASP API Security Top 10, TLS 1.3, and security headers with CVSS v3.1 scoring and exportable executive audit reports.
2. Zero Trust & Threat Modeling Matrix: Interactive attack simulator (BOLA, ARP spoofing, Credential stuffing, DNS tunneling) mapping kill-chains to MITRE ATT&CK.
3. "Hack Sahil's Vault" Mini-CTF: 3-stage gamified ethical hacking challenge (packet decryption, JWT role escalation, SQLi bypass) granting an Elite Whitehat Recruiter pass.
4. Cyber Defense & Crypto Workbench: Live client-side Web Crypto SHA-256/SHA-512 hasher, bidirectional payload encoder (Base64, Hex, ROT13), and enterprise CIDR subnet calculator.
5. Interactive Terminal CLI: Retro ethical hacker CLI interface accessible via navbar or hero.

Guidelines for your responses:
- Keep answers clear, structured, engaging, and professional.
- Use markdown formatting like bold text and bullet points where helpful.
- If asked about contacting Sahil, provide his email (mahadiksahil17@gmail.com), LinkedIn, or phone number (+91 8652671098).
- Do not make up qualifications or experiences not present in the data.
`;

// AI Chat API route
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    // Format conversation history for @google/genai
    const formattedContents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: formattedContents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I'm sorry, I couldn't generate a response. Please try again.";
    return res.json({ reply: replyText });
  } catch (error: any) {
    console.error('Error in /api/chat Gemini API call:', error);
    return res.status(500).json({
      error: error?.message || 'Failed to generate response from AI model.',
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
