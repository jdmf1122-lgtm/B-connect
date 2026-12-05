import React from 'react';
import { AppProviders } from './context/AppProviders';
import { useAuth } from './hooks/useAuth';
import { useUI } from './hooks/useUI';
import { AuthPage } from './components/auth/AuthPage';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { MdrrmoDashboard } from './components/dashboards/MdrrmoDashboard';
import { CaseList } from './components/cases/CaseList';
import { CaseDetailModal } from './components/cases/CaseDetailModal';
import { NewCaseModal } from './components/cases/NewCaseModal';
import { CreateAccountModal } from './components/auth/CreateAccountModal';
import { EditAccountModal } from './components/auth/EditAccountModal';
import { GraphNetworkView } from './components/graph/GraphNetworkView';
import { AnnualNarrativeReport } from './components/reports/AnnualNarrativeReport';
import { ResidentPortalView } from './components/resident/ResidentPortalView';
import { EmergencyAccidentAlarmModal } from './components/common/EmergencyAccidentAlarmModal';
import { MobileBottomNav } from './components/common/MobileBottomNav';

const AppContent: React.FC = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const {
    activeTab,
    isEditAccountModalOpen,
    setIsEditAccountModalOpen,
    userToEdit
  } = useUI();

  // If user is not authenticated or currentUser is missing, show Auth (Login & Create Account) Portal
  if (!isAuthenticated || !currentUser) {
    return <AuthPage />;
  }

  const renderContent = () => {
    // If logged in as resident citizen, route directly to Resident Portal
    if (currentUser?.agencyType === 'RESIDENT' || currentUser?.role === 'RESIDENT') {
      if (activeTab === 'submit_report') {
        return <ResidentPortalView key="submit" initialTab="submit" />;
      }
      if (activeTab === 'my_reports') {
        return <ResidentPortalView key="my_reports" initialTab="my_reports" />;
      }

      if (activeTab === 'cases') {
        return <CaseList />;
      }
      return <ResidentPortalView key="overview" initialTab="overview" />;
    }

    switch (activeTab) {
      case 'resident_portal':
        return <ResidentPortalView key="overview" initialTab="overview" />;
      case 'submit_report':
        return <MdrrmoDashboard />;
      case 'my_reports':
        return <ResidentPortalView key="my_reports" initialTab="my_reports" />;

      case 'dashboard':
        switch (currentUser?.agencyType) {
          case 'MDRRMO':
            return <MdrrmoDashboard />;
          case 'RESIDENT':
            return <ResidentPortalView initialTab="overview" />;
          default:
            return <MdrrmoDashboard />;
        }
      case 'cases':
        return <CaseList />;
      case 'incident_graph':
        return currentUser?.agencyType === 'MDRRMO'
          ? <GraphNetworkView />
          : <ResidentPortalView initialTab="overview" />;
      case 'annual_narrative':
        return <AnnualNarrativeReport />;
      default:
        return <CaseList />;
    }
  };

  const isMdrrmo = currentUser?.agencyType === 'MDRRMO';

  return (
    <div className="h-[100dvh] min-h-[100dvh] w-full flex flex-col font-sans text-ink overflow-hidden antialiased bg-paper">
      {/* Top Header */}
      <Header />

      {/* Main Workspace Area (Sidebar + Content) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Navigation Sidebar (Desktop persistent + Mobile slide-over drawer) */}
        <Sidebar />

        {/* Dynamic Page Container */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-paper">
          <main className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-7 space-y-4 sm:space-y-6 pb-24 lg:pb-7">
            <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
              {renderContent()}
            </div>
          </main>

          {/* System Footer (Hidden on small phone screens, shown on tablet/laptop) */}
          <footer className="hidden sm:flex h-9 lg:h-10 bg-paper-2 border-t border-rule px-4 sm:px-6 lg:px-8 items-center justify-between text-xs text-muted select-none flex-shrink-0 transition-colors">
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="hidden md:inline">Last system audit: 4 mins ago</span>
              <span className="hidden md:inline text-rule">|</span>
              <span className="font-medium text-ink num">
                Version 4.2.0-STABLE
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="font-medium truncate text-ink">
                Roxas Municipal Info Office
              </span>
              <div
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  isMdrrmo ? 'bg-warning' : 'bg-success'
                }`}
              />
              <span className="font-semibold text-ink">
                System fully encrypted
              </span>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (Visible on mobile/tablet screens < 1024px) */}
      <MobileBottomNav />

      <CaseDetailModal />
      {currentUser?.agencyType !== 'MDRRMO' && <NewCaseModal />}
      <CreateAccountModal />
      <EditAccountModal
        isOpen={isEditAccountModalOpen}
        onClose={() => setIsEditAccountModalOpen(false)}
        userToEdit={userToEdit}
      />
      <EmergencyAccidentAlarmModal />
    </div>
  );
};

import { ErrorBoundary } from './components/common/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AppContent />
      </AppProviders>
    </ErrorBoundary>
  );
}
