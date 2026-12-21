import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Partners } from './components/Partners';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { ResumeModal } from './components/ResumeModal';
import { EditProfileModal } from './components/EditProfileModal';
import { TerminalMode } from './components/TerminalMode';
import { AIChatWidget } from './components/AIChatWidget';
import { SecurityLabModal, SecurityLabTab } from './components/security-lab/SecurityLabModal';
import { SecurityLabBanner } from './components/security-lab/SecurityLabBanner';
import { MatrixBackground } from './components/MatrixBackground';
import { RamTouchEffect } from './components/RamTouchEffect';
import { 
  initialProfile, 
  initialProjects,
  initialExperiences, 
  initialSkillCategories,
  initialCertifications, 
  initialEducation,
  initialSecurityPartners
} from './data/portfolioData';
import { ProfileData } from './types';

export default function App() {
  // Theme state - defaults to sleek dark mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('sahil_portfolio_theme_v2');
    if (saved) return saved === 'dark';
    return true;
  });

  // Profile state with local storage persistence
  const [profile, setProfile] = useState<ProfileData>(() => {
    try {
      const saved = localStorage.getItem('sahil_portfolio_profile_v9');
      if (saved) return JSON.parse(saved);
      return initialProfile;
    } catch {
      return initialProfile;
    }
  });

  // Modals state
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [editProfileOpen, setEditProfileOpen] = useState<boolean>(false);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);
  const [securityLabOpen, setSecurityLabOpen] = useState<boolean>(false);
  const [securityLabDefaultTab, setSecurityLabDefaultTab] = useState<SecurityLabTab>('api-playground');
  const [activeSection, setActiveSection] = useState<string>('hero');

  // Sync theme to document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('sahil_portfolio_theme_v2', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('sahil_portfolio_theme_v2', 'light');
    }
  }, [isDarkMode]);

  // Track active section for navigation highlighting
  useEffect(() => {
    const sectionIds = ['hero', 'about', 'experience', 'projects', 'partners', 'contact'];
    const handleScroll = () => {
      const scrollY = window.scrollY;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop - 120;
          const height = el.offsetHeight;
          if (scrollY >= top && scrollY < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleToggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleOpenSecurityLab = (tab?: SecurityLabTab) => {
    if (tab) {
      setSecurityLabDefaultTab(tab);
    }
    setSecurityLabOpen(true);
  };

  const handleSaveProfile = (updated: ProfileData) => {
    setProfile(updated);
    try {
      localStorage.setItem('sahil_portfolio_profile_v9', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save profile', err);
    }
  };

  return (
    <div className="relative min-h-screen bg-zinc-200/50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 selection:bg-indigo-500/20 selection:text-indigo-600 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-300 font-sans transition-colors duration-200">
      {/* Subtle Matrix Rain Background Animation */}
      <MatrixBackground isDarkMode={isDarkMode} />

      {/* Press/Touch-and-Hold Floating राम Particle Effect */}
      <RamTouchEffect />

      {/* Navigation */}
      <Navbar
        profile={profile}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        onOpenResume={() => setResumeOpen(true)}
        onOpenEditProfile={() => setEditProfileOpen(true)}
        onOpenTerminal={() => setTerminalOpen(true)}
        onOpenSecurityLab={() => handleOpenSecurityLab()}
        activeSection={activeSection}
      />

      {/* Main Sections */}
      <main id="main-content" className="relative">
        {/* Core Resume Flow: 100% Uninterrupted and Contiguous */}
        <Hero
          profile={profile}
          onOpenResume={() => setResumeOpen(true)}
          onOpenTerminal={() => setTerminalOpen(true)}
          onOpenEditProfile={() => setEditProfileOpen(true)}
          onOpenSecurityLab={() => handleOpenSecurityLab()}
        />

        <About
          profile={profile}
          certifications={initialCertifications}
          education={initialEducation}
          onOpenResume={() => setResumeOpen(true)}
        />

        <Experience
          experiences={initialExperiences}
        />

        <Projects
          projects={initialProjects}
        />

        <Partners
          partners={initialSecurityPartners}
        />

        <Contact
          profile={profile}
        />

        {/* Dedicated Interactive Security Lab Launchpad */}
        <SecurityLabBanner onOpenLab={handleOpenSecurityLab} />
      </main>

      {/* Footer */}
      <div className="relative">
        <Footer profile={profile} />
      </div>

      {/* Subtle Scroll to Top Button */}
      <ScrollToTop />

      {/* Interactive Terminal Mode (Retro Cyber CLI) */}
      <TerminalMode
        isOpen={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        profile={profile}
        projects={initialProjects}
        experiences={initialExperiences}
        certifications={initialCertifications}
        partners={initialSecurityPartners}
        education={initialEducation}
        skillCategories={initialSkillCategories}
        onOpenResume={() => setResumeOpen(true)}
      />

      {/* Interactive Resume & CV Modal */}
      <ResumeModal
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
        profile={profile}
        experiences={initialExperiences}
        certifications={initialCertifications}
        education={initialEducation}
        skillCategories={initialSkillCategories}
      />

      {/* Dedicated Interactive Cyber Security Operations Lab Modal */}
      <SecurityLabModal
        isOpen={securityLabOpen}
        onClose={() => setSecurityLabOpen(false)}
        defaultTab={securityLabDefaultTab}
      />

      {/* Interactive AI Portfolio Chat Widget (Gemini-powered) */}
      <AIChatWidget profile={profile} />

      {/* Profile Customizer Modal */}
      <EditProfileModal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        profile={profile}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
