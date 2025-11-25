import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import WaitlistForm from './components/WaitlistForm';
import SuccessModal from './components/SuccessModal';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import { useTheme } from './hooks/useTheme';

type ViewType = 'landing' | 'dashboard' | 'admin';

function App() {
  useTheme();

  const [view, setView] = useState<ViewType>('landing');
  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');
  const [referralCode, setReferralCode] = useState<string>('');

  useEffect(() => {
    // Check for admin route
    if (window.location.pathname === '/admin') {
      setView('admin');
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      setReferralCode(ref);
      setShowWaitlistForm(true);
    }

    const savedEmail = localStorage.getItem('neo_whitelist_email');
    if (savedEmail) {
      setUserEmail(savedEmail);
      setView('dashboard');
    }
  }, []);

  const handleJoinWaitlist = () => {
    setShowWaitlistForm(true);
  };

  const handleWaitlistSuccess = (email: string) => {
    setUserEmail(email);
    localStorage.setItem('neo_whitelist_email', email);
    setShowWaitlistForm(false);
    setShowSuccessModal(true);
  };

  const handleViewDashboard = () => {
    setShowSuccessModal(false);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('neo_whitelist_email');
    setUserEmail('');
    setView('landing');
  };

  if (view === 'admin') {
    return <AdminPanel />;
  }

  if (view === 'dashboard' && userEmail) {
    return <Dashboard userEmail={userEmail} onLogout={handleLogout} />;
  }

  return (
    <>
      <LandingPage onJoinWaitlist={handleJoinWaitlist} />

      {showWaitlistForm && (
        <WaitlistForm
          onClose={() => setShowWaitlistForm(false)}
          onSuccess={handleWaitlistSuccess}
          referralCode={referralCode}
        />
      )}

      {showSuccessModal && (
        <SuccessModal
          userEmail={userEmail}
          onViewDashboard={handleViewDashboard}
        />
      )}
    </>
  );
}

export default App;
