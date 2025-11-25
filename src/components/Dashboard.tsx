import { useState, useEffect } from 'react';
import { Copy, Check, Users, TrendingUp, Award, LogOut } from 'lucide-react';
import { supabase, WaitlistEntry } from '../lib/supabase';
import SocialShare from './SocialShare';
import CountdownTimer from './CountdownTimer';

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
}

export default function Dashboard({ userEmail, onLogout }: DashboardProps) {
  const [user, setUser] = useState<WaitlistEntry | null>(null);
  const [referrals, setReferrals] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);

  const referralLink = user
    ? `${window.location.origin}?ref=${user.referral_code}`
    : '';

  useEffect(() => {
    loadUserData();
  }, [userEmail]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const { data: userData, error: userError } = await supabase
        .from('waitlist_entries')
        .select('*')
        .eq('email', userEmail)
        .maybeSingle();

      if (userError) throw userError;
      if (!userData) {
        setLoading(false);
        return;
      }

      setUser(userData);

      const { data: referralData, error: referralError } = await supabase
        .from('waitlist_entries')
        .select('*')
        .eq('referred_by', userData.referral_code)
        .order('created_at', { ascending: false });

      if (referralError) throw referralError;
      setReferrals(referralData || []);

      const { count } = await supabase
        .from('waitlist_entries')
        .select('*', { count: 'exact', head: true });

      setTotalUsers(count || 0);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">User not found</div>
      </div>
    );
  }

  const launchDate = new Date('2025-12-31T00:00:00');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <nav className="container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Neo Whitelist</h1>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">Welcome, {user.name}</h2>
          <p className="text-slate-300">Track your position and invite friends to move up</p>
        </div>

        <div className="mb-12">
          <CountdownTimer launchDate={launchDate} />
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <StatCard
            icon={<TrendingUp className="w-8 h-8 text-blue-400" />}
            label="Your Position"
            value={`#${user.position}`}
            subtitle={`out of ${totalUsers} users`}
          />
          <StatCard
            icon={<Users className="w-8 h-8 text-cyan-400" />}
            label="Referrals"
            value={user.referral_count.toString()}
            subtitle="friends joined"
          />
          <StatCard
            icon={<Award className="w-8 h-8 text-purple-400" />}
            label="Status"
            value={user.position <= 100 ? 'Early Bird' : 'Waitlist'}
            subtitle={user.position <= 100 ? '50% discount' : 'Regular access'}
          />
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700 mb-12">
          <h3 className="text-2xl font-bold text-white mb-4">Share Your Referral Link</h3>
          <p className="text-slate-300 mb-6">
            Invite friends to move up the waitlist. Each friend who joins moves you up 1 spot!
          </p>

          <div className="flex gap-3">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
            <button
              onClick={copyToClipboard}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mb-12">
          <SocialShare referralLink={referralLink} userName={user.name} />
        </div>

        {referrals.length > 0 && (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
            <h3 className="text-2xl font-bold text-white mb-6">Your Referrals ({referrals.length})</h3>
            <div className="space-y-3">
              {referrals.map((referral) => (
                <div
                  key={referral.id}
                  className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg"
                >
                  <div>
                    <p className="text-white font-semibold">{referral.name}</p>
                    <p className="text-slate-400 text-sm">{referral.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-300 text-sm">Position</p>
                    <p className="text-white font-bold">#{referral.position}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, subtitle }: { icon: React.ReactNode; label: string; value: string; subtitle: string }) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <div className="flex items-start justify-between mb-4">
        <div className="text-slate-300 text-sm font-medium">{label}</div>
        {icon}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-slate-400 text-sm">{subtitle}</div>
    </div>
  );
}
