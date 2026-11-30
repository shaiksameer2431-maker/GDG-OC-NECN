import React, { useState, useEffect, useCallback } from 'react';
import type { Student, OfficialCourse, CohortStats } from './types';
import { storageService } from './services/storageService';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { OverviewPage } from './pages/OverviewPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { LearningJourneyPage } from './pages/LearningJourneyPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { AboutPage } from './pages/AboutPage';
import { BadgeReportPage } from './pages/BadgeReportPage';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Luxury3DView } from './components/luxury/Luxury3DView';
import { BronzeMilestoneIntro } from './components/achievements/BronzeMilestoneIntro';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Full-screen Bronze Milestone Intro (auto-plays on initial page load / refresh, then fades into website)
  const [showBronzeIntro, setShowBronzeIntro] = useState<boolean>(true);
  const [preloadOverview, setPreloadOverview] = useState<boolean>(false);

  const handlePreloadIntro = useCallback(() => {
    setPreloadOverview(true);
  }, []);

  const handleCompleteIntro = useCallback(() => {
    setShowBronzeIntro(false);
    try {
      window.scrollTo(0, 0);
    } catch {
      // safe fallback
    }
  }, []);

  // App Data state
  const [students, setStudents] = useState<Student[]>(() => storageService.getStudents());
  const [officialCourses] = useState<OfficialCourse[]>(() => storageService.getOfficialCourses());
  const [stats, setStats] = useState<CohortStats>(() => storageService.getCohortStats());

  // Refresh callback
  const refreshData = useCallback(() => {
    setStudents(storageService.getStudents());
    setStats(storageService.getCohortStats());
  }, []);

  // Hash-based routing synchronization
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').trim();
      if (!hash) {
        setCurrentTab('overview');
        setSelectedStudentId(null);
        return;
      }

      if (hash.startsWith('students/')) {
        const id = hash.replace('students/', '');
        setSelectedStudentId(id);
        setCurrentTab('students');
      } else {
        setCurrentTab(hash);
        setSelectedStudentId(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Real-time synchronization: fetches live data from GitHub cloud & listens to local storage events
  useEffect(() => {
    // 1. Initial background fetch immediately upon app load
    storageService.fetchLiveGitHubData().then(updated => {
      if (updated) refreshData();
    });

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('necn_cloud_champions')) {
        refreshData();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    const handleLiveSync = () => {
      refreshData();
    };
    window.addEventListener('necn_live_data_synced', handleLiveSync);

    // 2. Auto-fetch when user switches back to this browser tab
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        storageService.fetchLiveGitHubData().then(updated => {
          if (updated) refreshData();
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);

    // 3. Periodic 30s background poll for seamless updates
    const pollInterval = setInterval(() => {
      storageService.fetchLiveGitHubData().then(updated => {
        if (updated) refreshData();
      });
    }, 30000);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('necn_leaderboard_sync');
      channel.onmessage = () => {
        refreshData();
      };
    } catch {}

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('necn_live_data_synced', handleLiveSync);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
      clearInterval(pollInterval);
      channel?.close();
    };
  }, [refreshData]);

  const navigateTo = (tab: string, studentId?: string) => {
    if (tab === 'students' && studentId) {
      setSelectedStudentId(studentId);
      setCurrentTab('students');
      window.location.hash = `students/${studentId}`;
    } else {
      setSelectedStudentId(null);
      setCurrentTab(tab);
      window.location.hash = tab;
    }
    try {
      window.scrollTo(0, 0);
    } catch {}
  };

  const selectedStudent = selectedStudentId
    ? students.find(s => s.id === selectedStudentId)
    : undefined;

  const isPosterHome = currentTab === 'overview';
  const isLuxury3DTab = currentTab === 'luxury-3d' || currentTab === '3d';

  return (
    <div className="relative min-h-screen bg-[#FAF6EC] text-slate-900 flex flex-col antialiased font-sans selection:bg-[#FDD35B]/30 selection:text-amber-900">
      
      {/* FULL-SCREEN ANIMATED BRONZE MILESTONE ACHIEVEMENT INTRO (7-second dedicated celebratory intro) */}
      {showBronzeIntro && (
        <BronzeMilestoneIntro
          onPreload={handlePreloadIntro}
          onComplete={handleCompleteIntro}
        />
      )}

      {/* FLOATING NAVBAR (Untouched Windows / Desktop version) */}
      {!isPosterHome && !isLuxury3DTab && (
        <Navbar
          currentTab={currentTab}
          onTabChange={(tab) => navigateTo(tab)}
          stats={stats}
        />
      )}

      {/* Back to Home Floating Button on Desktop when viewing sub-pages */}
      {!isPosterHome && !isLuxury3DTab && (
        <div className="fixed top-4 left-4 z-40 hidden md:block">
          <button
            onClick={() => navigateTo('overview')}
            className="px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-md text-xs font-bold text-slate-700 hover:text-blue-600 transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <span>←</span>
            <span>Return to Overview</span>
          </button>
        </div>
      )}

      {/* MAIN CONTAINER (Fluid scaling across mobile and desktop) */}
      <main className={`relative z-10 flex-grow w-full ${isPosterHome || isLuxury3DTab ? 'max-w-none mx-0 p-0' : 'max-w-6xl xl:max-w-7xl mx-auto px-3 sm:px-4 md:px-6 pb-24 md:pb-16 pt-6 md:pt-24'}`}>
        <ErrorBoundary>
          {isPosterHome && (!showBronzeIntro || preloadOverview) && (
            <OverviewPage
              stats={stats}
              topStudents={students}
              officialCourses={officialCourses}
              onNavigate={navigateTo}
            />
          )}

          {isLuxury3DTab && (
            <Luxury3DView
              stats={stats}
              students={students}
              officialCourses={officialCourses}
              onNavigate={navigateTo}
            />
          )}

          {currentTab === 'leaderboard' && (
            <LeaderboardPage
              students={students}
              stats={stats}
              onSelectStudent={(id) => navigateTo('students', id)}
            />
          )}

          {currentTab === 'report' && (
            <BadgeReportPage
              students={students}
              officialCourses={officialCourses}
              stats={stats}
              onSelectStudent={(id) => navigateTo('students', id)}
              onNavigateToLeaderboard={() => navigateTo('leaderboard')}
            />
          )}

          {currentTab === 'students' && (
            selectedStudent ? (
              <StudentProfilePage
                student={selectedStudent}
                officialCourses={officialCourses}
                onBack={() => navigateTo('leaderboard')}
              />
            ) : (
              <div className="pt-32 text-center space-y-4">
                <p className="text-slate-500 text-sm">Student profile not found.</p>
                <button
                  onClick={() => navigateTo('leaderboard')}
                  className="apple-pill-btn bg-blue-600 text-xs font-bold text-white shadow-sm"
                >
                  Return to Leaderboard
                </button>
              </div>
            )
          )}

          {currentTab === 'journey' && (
            <LearningJourneyPage
              officialCourses={officialCourses}
              students={students}
              onSelectStudent={(id) => navigateTo('students', id)}
            />
          )}

          {currentTab === 'achievements' && (
            <AchievementsPage
              stats={stats}
              students={students}
              officialCourses={officialCourses}
              onSelectStudent={(id) => navigateTo('students', id)}
            />
          )}

          {currentTab === 'about' && (
            <AboutPage />
          )}
        </ErrorBoundary>
      </main>

      {/* FOOTER (Shown on sub-pages on desktop) */}
      {!isPosterHome && !isLuxury3DTab && <Footer onNavigate={navigateTo} />}

      {/* MOBILE BOTTOM NAVIGATION DOCK (Persistent on mobile with overview, leaderboard, journey, achievements, about) */}
      {!isLuxury3DTab && (
        <MobileBottomNav
          currentTab={currentTab}
          onTabChange={(tab) => navigateTo(tab)}
        />
      )}
    </div>
  );
}

export default App;
