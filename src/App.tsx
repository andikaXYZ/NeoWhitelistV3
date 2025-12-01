import { useState, useEffect } from 'react';
import { authService, AuthUser } from './lib/auth';
import { organizationService, Organization } from './lib/organizations';
import { landingPageService } from './lib/landingPageBuilder';
import { logger } from './utils/logger';
import GlobalShowcase from './components/GlobalShowcase';
import OrgLandingPage from './components/OrgLandingPage';
import CustomLandingPage from './components/CustomLandingPage';
import AuthModal from './components/AuthModal';
import OnboardingFlow from './components/OnboardingFlow';
import AdminPanel from './components/AdminPanel';
import WaitlistForm from './components/WaitlistForm';
import Dashboard from './components/Dashboard';
import SuccessModal from './components/SuccessModal';

type AppView = 'global' | 'onboarding' | 'admin' | 'org-landing' | 'user-dashboard';

function App() {
  const [view, setView] = useState<AppView>('global');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [hasCustomLanding, setHasCustomLanding] = useState(false);

  useEffect(() => {
    initializeApp();

    const { data: { subscription } } = authService.onAuthStateChange((user) => {
      setUser(user);
      if (user) {
        loadUserOrganization(user.id);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const initializeApp = async () => {
    const slug = window.location.pathname.slice(1).split('/')[0];

    if (slug === '' || slug === 'app' || slug === 'admin') {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);

      if (currentUser) {
        await loadUserOrganization(currentUser.id);
        if (slug === 'admin' || slug === 'app') {
          setView('admin');
        } else {
          setView('global');
        }
      } else if (slug === 'admin' || slug === 'app') {
        setShowAuthModal(true);
        setView('global');
      } else {
        setView('global');
      }
    } else {
      const org = await organizationService.getOrganizationBySlug(slug);
      if (org) {
        setOrganization(org);

        const { sections } = await landingPageService.getPublicTemplate(org.id);
        setHasCustomLanding(sections.length > 0);

        setView('org-landing');
      } else {
        setView('global');
      }
    }

    setLoading(false);
  };

  const loadUserOrganization = async (userId: string) => {
    try {
      const orgs = await organizationService.getMyOrganizations(userId);
      if (orgs.length > 0) {
        setOrganization(orgs[0]);
      }
    } catch (error) {
      logger.error('Failed to load user organization', error, { context: 'App.loadUserOrganization' });
    }
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    setView('onboarding');
  };

  const handleLoginSuccess = async (userId: string) => {
    const orgs = await organizationService.getMyOrganizations(userId);
    if (orgs.length > 0) {
      setOrganization(orgs[0]);
      setView('admin');
      window.history.pushState({}, '', '/admin');
    } else {
      setView('onboarding');
    }
  };

  const handleOnboardingComplete = async (orgId: string) => {
    const org = await organizationService.getOrganizationBySlug(
      window.location.pathname.slice(1)
    );
    if (!org) {
      const orgs = await organizationService.getMyOrganizations(user!.id);
      setOrganization(orgs.find(o => o.id === orgId) || null);
    }
    setView('admin');
  };

  const handleWaitlistSuccess = (email: string) => {
    console.log('[App] Waitlist success with email:', email);
    setUserEmail(email);
    setShowWaitlistForm(false);
    setShowSuccessModal(true);
  };

  const handleViewDashboard = async () => {
    console.log('[App] View dashboard for email:', userEmail);
    setShowSuccessModal(false);
    // Wait 2 seconds for database to sync before loading dashboard
    // This handles eventual consistency issues with Supabase
    await new Promise(resolve => setTimeout(resolve, 2000));
    setView('user-dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (view === 'onboarding' && user) {
    return <OnboardingFlow userId={user.id} userEmail={user.email} onComplete={handleOnboardingComplete} />;
  }

  if (view === 'admin' && user && organization) {
    return <AdminPanel organizationId={organization.id} onLogout={() => {
      authService.signOut();
      setUser(null);
      setOrganization(null);
      setView('global');
      window.history.pushState({}, '', '/');
    }} />;
  }

  if (view === 'user-dashboard') {
    return <Dashboard userEmail={userEmail} onLogout={() => {
      setUserEmail('');
      setView(organization ? 'org-landing' : 'global');
    }} />;
  }

  if (view === 'org-landing' && organization) {
    const LandingComponent = hasCustomLanding ? CustomLandingPage : OrgLandingPage;

    return (
      <>
        <LandingComponent
          organization={organization}
          onJoinWaitlist={() => setShowWaitlistForm(true)}
        />
        {showWaitlistForm && (
          <WaitlistForm
            organizationId={organization.id}
            onClose={() => setShowWaitlistForm(false)}
            onSuccess={handleWaitlistSuccess}
          />
        )}
        {showSuccessModal && (
          <SuccessModal
            userEmail={userEmail}
            onClose={() => setShowSuccessModal(false)}
            onViewDashboard={handleViewDashboard}
          />
        )}
      </>
    );
  }

  return (
    <>
      <GlobalShowcase
        onCreateWaitlist={() => {
          setShowAuthModal(true);
        }}
        onLogin={handleLoginSuccess}
      />
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
          initialMode="signup"
        />
      )}
    </>
  );
}

export default App;
