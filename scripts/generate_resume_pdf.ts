import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';
import path from 'path';

async function generateResumePdf() {
  const pdfDoc = await PDFDocument.create();
  
  // Standard Letter page size: 612 x 792 points
  const page = pdfDoc.addPage([612, 792]);
  const { width, height } = page.getSize();
  
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  
  // Colors
  const darkNavy = rgb(15 / 255, 23 / 255, 42 / 255);    // #0f172a
  const slate700 = rgb(51 / 255, 65 / 255, 85 / 255);    // #334155
  const slate600 = rgb(71 / 255, 85 / 255, 105 / 255);   // #475569
  const accentBlue = rgb(30 / 255, 64 / 255, 175 / 255);  // #1e40af
  const borderGray = rgb(203 / 255, 213 / 255, 225 / 255); // #cbd5e1

  let y = height - 36; // Start 36pt from top (0.5 inch margin)
  const left = 36;
  const contentWidth = width - (left * 2); // 540 pt
  
  // Helper to draw section header
  const drawSectionHeader = (title: string) => {
    y -= 10;
    page.drawText(title, {
      x: left,
      y: y,
      size: 10,
      font: fontBold,
      color: accentBlue,
    });
    y -= 4;
    page.drawLine({
      start: { x: left, y: y },
      end: { x: left + contentWidth, y: y },
      thickness: 0.8,
      color: borderGray,
    });
    y -= 8;
  };

  // Header - Name
  const nameText = 'SAHIL SANDEEP MAHADIK';
  const nameWidth = fontBold.widthOfTextAtSize(nameText, 17);
  page.drawText(nameText, {
    x: (width - nameWidth) / 2,
    y: y,
    size: 17,
    font: fontBold,
    color: darkNavy,
  });
  y -= 14;

  // Contact line 1
  const contact1 = 'Mumbai, India  |  +91 8652671098  |  mahadiksahil17@gmail.com';
  const c1Width = fontRegular.widthOfTextAtSize(contact1, 8.5);
  page.drawText(contact1, {
    x: (width - c1Width) / 2,
    y: y,
    size: 8.5,
    font: fontRegular,
    color: slate700,
  });
  y -= 11;

  // Contact line 2
  const contact2 = 'linkedin.com/in/sahil-sandeep-mahadik-56b646166  |  github.com/Sahil98677  |  DOB: 31st Dec 2001';
  const c2Width = fontRegular.widthOfTextAtSize(contact2, 8.5);
  page.drawText(contact2, {
    x: (width - c2Width) / 2,
    y: y,
    size: 8.5,
    font: fontRegular,
    color: slate600,
  });
  y -= 4;

  // --- SUMMARY ---
  drawSectionHeader('PROFESSIONAL SUMMARY');
  const summary = 'Security Architect & IT Specialist with comprehensive experience in enterprise network monitoring, vulnerability assessment (VAPT), and incident triage. Proven track record deploying Zero Trust architectures, FortiGate & SonicWall firewalls, AI-driven SecOps (CyCraft), and continuous infrastructure health monitoring (PRTG/MRTG). Skilled in OWASP Top 10, API security testing, routing protocols (OSPF, EIGRP), and SOC operations.';
  
  // Wrap summary text
  const wrapText = (text: string, maxWidth: number, font: any, size: number) => {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, size);
      if (testWidth <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  };

  const summaryLines = wrapText(summary, contentWidth, fontRegular, 8.5);
  for (const line of summaryLines) {
    page.drawText(line, {
      x: left,
      y: y,
      size: 8.5,
      font: fontRegular,
      color: slate700,
    });
    y -= 10.5;
  }

  // --- PROFESSIONAL EXPERIENCE ---
  drawSectionHeader('PROFESSIONAL EXPERIENCE');

  // Job 1: Crescent Technologies
  page.drawText('Security Architect', {
    x: left,
    y: y,
    size: 9.5,
    font: fontBold,
    color: darkNavy,
  });
  const co1 = 'Crescent Technologies — Mumbai, India';
  page.drawText(co1, {
    x: left + fontBold.widthOfTextAtSize('Security Architect', 9.5) + 6,
    y: y,
    size: 9,
    font: fontRegular,
    color: slate700,
  });
  const date1 = 'March 2026 – Present';
  page.drawText(date1, {
    x: left + contentWidth - fontRegular.widthOfTextAtSize(date1, 8.5),
    y: y,
    size: 8.5,
    font: fontBold,
    color: slate700,
  });
  y -= 11;

  const job1Bullets = [
    'Enforced Zero Trust network access models, micro-segmentation, and hardened security policies across enterprise perimeter gateways.',
    'Conducted Vulnerability Assessment & Penetration Testing (VAPT) across REST API endpoints and web assets utilizing Burp Suite, Nuclei, and Nessus.',
    'Configured and audited firewall rules and security policies on next-generation firewalls including FortiGate and SonicWall.',
    'Integrated AI-powered SecOps solutions (CyCraft ASM/EDR) and established automated SOC detection rules and incident escalation playbooks.',
    'Reviewed enterprise routing protocols and network configuration changes to safeguard infrastructure integrity and minimize attack surfaces.',
  ];

  for (const bullet of job1Bullets) {
    const wrapped = wrapText(bullet, contentWidth - 14, fontRegular, 8.2);
    page.drawText('•', { x: left + 2, y: y, size: 8.2, font: fontBold, color: slate600 });
    wrapped.forEach((line, index) => {
      page.drawText(line, {
        x: left + 12,
        y: y,
        size: 8.2,
        font: fontRegular,
        color: slate700,
      });
      y -= 9.5;
    });
    y -= 1;
  }

  y -= 3;
  // Job 2: Allied Global
  page.drawText('Network Engineer', {
    x: left,
    y: y,
    size: 9.5,
    font: fontBold,
    color: darkNavy,
  });
  const co2 = 'Allied Global Pvt. Ltd. — Mumbai, India';
  page.drawText(co2, {
    x: left + fontBold.widthOfTextAtSize('Network Engineer', 9.5) + 6,
    y: y,
    size: 9,
    font: fontRegular,
    color: slate700,
  });
  const date2 = 'Nov 2024 – Feb 2026';
  page.drawText(date2, {
    x: left + contentWidth - fontRegular.widthOfTextAtSize(date2, 8.5),
    y: y,
    size: 8.5,
    font: fontBold,
    color: slate700,
  });
  y -= 11;

  const job2Bullets = [
    'Supervised 24/7 enterprise network operations across multi-site nodes using PRTG and MRTG, ensuring 99.9% network availability.',
    'Provided rapid L1/L2 incident resolution for packet loss, link flapping, circuit degradation, and hardware anomalies.',
    'Configured Huawei enterprise switches, VLAN segmentation, NAT, ACL security filters, and dynamic routing (OSPF, EIGRP, RIP).',
    'Performed deep packet analysis with Wireshark to diagnose protocol-level anomalies and liaised with telecom providers for SLA restoration.',
  ];

  for (const bullet of job2Bullets) {
    const wrapped = wrapText(bullet, contentWidth - 14, fontRegular, 8.2);
    page.drawText('•', { x: left + 2, y: y, size: 8.2, font: fontBold, color: slate600 });
    wrapped.forEach((line) => {
      page.drawText(line, {
        x: left + 12,
        y: y,
        size: 8.2,
        font: fontRegular,
        color: slate700,
      });
      y -= 9.5;
    });
    y -= 1;
  }

  // --- EDUCATION ---
  drawSectionHeader('EDUCATION');

  // Edu 1
  page.drawText('B.E. in Electronics and Telecommunication Engineering', {
    x: left,
    y: y,
    size: 9,
    font: fontBold,
    color: darkNavy,
  });
  const cgpa = 'CGPA: 6.63 / 10';
  page.drawText(cgpa, {
    x: left + contentWidth - fontBold.widthOfTextAtSize(cgpa, 8.5),
    y: y,
    size: 8.5,
    font: fontBold,
    color: slate700,
  });
  y -= 10;
  page.drawText('Mumbai University — Bharati Vidyapeeth College of Engineering, Navi Mumbai', {
    x: left,
    y: y,
    size: 8.2,
    font: fontRegular,
    color: slate600,
  });
  y -= 11;

  // Edu 2
  page.drawText('Diploma in Electronics and Telecommunication Engineering', {
    x: left,
    y: y,
    size: 9,
    font: fontBold,
    color: darkNavy,
  });
  const diplomaScore = '91.29% (Distinction)';
  page.drawText(diplomaScore, {
    x: left + contentWidth - fontBold.widthOfTextAtSize(diplomaScore, 8.5),
    y: y,
    size: 8.5,
    font: fontBold,
    color: accentBlue,
  });
  y -= 10;
  page.drawText('Maharashtra State Board of Technical Education — Vidyalankar Polytechnic, Wadala', {
    x: left,
    y: y,
    size: 8.2,
    font: fontRegular,
    color: slate600,
  });
  y -= 10;

  // --- TECHNICAL SKILLS ---
  drawSectionHeader('TECHNICAL SKILLS & COMPETENCIES');

  const skills = [
    { label: 'Cyber Security & VAPT:', list: 'Vulnerability Assessment (VAPT), OWASP Top 10, API Security Testing, SOC Operations, Threat Hunting' },
    { label: 'Networking & Hardware:', list: 'TCP/IP, Routing & Switching, VLANs, NAT, ACL Security, Huawei Switches, FortiGate, SonicWall' },
    { label: 'Security & Audit Tools:', list: 'Nessus, Nmap, Burp Suite Professional, Wireshark, Nuclei, PRTG Network Monitor, MRTG' },
  ];

  for (const sk of skills) {
    page.drawText(sk.label, {
      x: left,
      y: y,
      size: 8.2,
      font: fontBold,
      color: darkNavy,
    });
    const labelW = fontBold.widthOfTextAtSize(sk.label, 8.2);
    page.drawText(sk.list, {
      x: left + labelW + 6,
      y: y,
      size: 8.2,
      font: fontRegular,
      color: slate700,
    });
    y -= 10.5;
  }

  // --- CERTIFICATIONS ---
  drawSectionHeader('CERTIFICATIONS');

  const certs = [
    { name: 'Certified Ethical Hacker (CEHv13)', id: 'ECC4169783052', org: 'EC-Council' },
    { name: 'Certified API Hacking Junior (CAPIJ)', id: 'pGOF1lV6', org: 'APIsec University' },
    { name: 'Cybersecurity Program v5.0', id: 'TN47717', org: 'TeleNetworks Technologies' },
  ];

  for (const cert of certs) {
    page.drawText(`• ${cert.name}`, {
      x: left + 2,
      y: y,
      size: 8.2,
      font: fontBold,
      color: darkNavy,
    });
    const nameW = fontBold.widthOfTextAtSize(`• ${cert.name}`, 8.2);
    const detail = `— ${cert.org} (Credential ID: ${cert.id})`;
    page.drawText(detail, {
      x: left + 2 + nameW + 4,
      y: y,
      size: 8.2,
      font: fontRegular,
      color: slate600,
    });
    y -= 10.5;
  }

  const pdfBytes = await pdfDoc.save();
  const outPath = path.resolve('public/assets/Sahil_Sandeep_Mahadik_Resume.pdf');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, pdfBytes);
  console.log(`Generated single-page PDF at: ${outPath} (${pdfBytes.length} bytes, Total pages: ${pdfDoc.getPageCount()})`);
}

generateResumePdf().catch(console.error);
