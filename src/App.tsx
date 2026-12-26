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
import { ToolsPage } from './components/ToolsPage';
import { PageShell, PageView } from './components/PageShell';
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

const PAGE_PATHS: Record<PageView, string> = {
  home: '/',
  about: '/about',
  experience: '/experience',
  projects: '/projects',
  connections: '/connections',
  contact: '/contact',
  tools: '/tools',
};

function getInitialView(): PageView {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const candidate = path.replace(/^\//, '') || hash;

  if (candidate === 'about') return 'about';
  if (candidate === 'experience') return 'experience';
  if (candidate === 'projects') return 'projects';
  if (candidate === 'connections' || candidate === 'partners') return 'connections';
  if (candidate === 'contact') return 'contact';
  if (candidate === 'tools') return 'tools';
  return 'home';
}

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

  // Page view state ('home' or any dedicated section page)
  const [currentView, setCurrentView] = useState<PageView>(getInitialView);

  // Modals state
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [editProfileOpen, setEditProfileOpen] = useState<boolean>(false);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);
  const [securityLabOpen, setSecurityLabOpen] = useState<boolean>(false);
  const [securityLabDefaultTab, setSecurityLabDefaultTab] = useState<SecurityLabTab>('api-playground');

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

  // Sync view with browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentView(getInitialView());
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const scrollToAbout = () => {
    requestAnimationFrame(() => {
      const aboutEl = document.getElementById('about');
      if (aboutEl) {
        const topOffset = 72;
        const top = aboutEl.getBoundingClientRect().top + window.scrollY - topOffset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  };

  useEffect(() => {
    if (currentView === 'about') {
      scrollToAbout();
    }
  }, [currentView]);

  const handleNavigatePage = (page: PageView) => {
    const targetPath = PAGE_PATHS[page];
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({ view: page }, '', targetPath);
    }

    if (page === 'about') {
      setCurrentView('about');
      scrollToAbout();
      return;
    }

    setCurrentView(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
        currentView={currentView}
        onNavigatePage={handleNavigatePage}
      />

      {/* Main Content (Dedicated Page Per Section) */}
      <main id="main-content" className="relative">
        {currentView === 'tools' && (
          <ToolsPage
            onNavigate={handleNavigatePage}
            onOpenSecurityLab={handleOpenSecurityLab}
            onOpenTerminal={() => setTerminalOpen(true)}
          />
        )}

        {(currentView === 'home' || currentView === 'about') && (
          <>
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
          </>
        )}

        {currentView === 'experience' && (
          <PageShell label="Experience" onNavigate={handleNavigatePage}>
            <Experience experiences={initialExperiences} />
          </PageShell>
        )}

        {currentView === 'projects' && (
          <PageShell label="Projects" onNavigate={handleNavigatePage}>
            <Projects projects={initialProjects} />
          </PageShell>
        )}

        {currentView === 'connections' && (
          <PageShell label="Connections" onNavigate={handleNavigatePage}>
            <Partners
              partners={initialSecurityPartners}
              onContactClick={() => handleNavigatePage('contact')}
            />
          </PageShell>
        )}

        {currentView === 'contact' && (
          <PageShell label="Contact" onNavigate={handleNavigatePage} showConnectLink={false}>
            <Contact profile={profile} />
          </PageShell>
        )}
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
