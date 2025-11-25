import { useState, useEffect } from 'react';
import { Rocket, Users, TrendingUp, Sparkles, ArrowRight, Crown, Calendar, Gift, BarChart3, Zap, Shield, Star, LogIn, CheckCircle2, Mail, Globe, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ThemeToggle from './ThemeToggle';
import AuthModal from './AuthModal';

interface WaitlistCampaign {
  organization_id: string;
  organization_name: string;
  organization_slug: string;
  organization_logo: string | null;
  primary_color: string;
  tagline: string;
  total_signups: number;
  created_at: string;
}

interface GlobalShowcaseProps {
  onCreateWaitlist: () => void;
  onLogin: (userId: string, email: string) => void;
}

export default function GlobalShowcase({ onCreateWaitlist, onLogin }: GlobalShowcaseProps) {
  const [campaigns, setCampaigns] = useState<WaitlistCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [stats, setStats] = useState({
    totalOrganizations: 0,
    totalSignups: 0,
    totalReferrals: 0,
  });

  useEffect(() => {
    loadGlobalData();

    const subscription = supabase
      .channel('global-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'waitlist_entries' }, () => {
        loadGlobalData();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadGlobalData = async () => {
    try {
      const { data: orgsData } = await supabase
        .from('organizations')
        .select('id, name, slug, logo_url, primary_color, tagline, created_at');

      const { data: entriesData } = await supabase
        .from('waitlist_entries')
        .select('organization_id, referral_count');

      if (orgsData && entriesData) {
        const campaignStats = orgsData.map((org) => {
          const orgEntries = entriesData.filter((e) => e.organization_id === org.id);
          return {
            organization_id: org.id,
            organization_name: org.name,
            organization_slug: org.slug,
            organization_logo: org.logo_url,
            primary_color: org.primary_color,
            tagline: org.tagline,
            total_signups: orgEntries.length,
            created_at: org.created_at,
          };
        });

        campaignStats.sort((a, b) => {
          if (b.total_signups !== a.total_signups) {
            return b.total_signups - a.total_signups;
          }
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

        setCampaigns(campaignStats.slice(0, 6));

        const totalReferrals = entriesData.reduce((sum, e) => sum + e.referral_count, 0);
        setStats({
          totalOrganizations: orgsData.length,
          totalSignups: entriesData.length,
          totalReferrals,
        });
      }
    } catch (error) {
      console.error('Error loading global data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <nav className="fixed top-0 w-full z-50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-2xl border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="container mx-auto px-6 py-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl blur-md opacity-40" />
                <div className="relative w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Waitlist Pro</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                onClick={() => setShowAuthModal(true)}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium transition-colors text-sm"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </button>
              <button
                onClick={onCreateWaitlist}
                className="px-4 py-2 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold rounded-lg transition-all text-sm"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-24">
        <section className="relative py-20 sm:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-50 via-white to-white dark:from-blue-950/20 dark:via-slate-950 dark:to-slate-950" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.1),transparent_50%)] dark:bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.05),transparent_50%)]" />

          <div className="container mx-auto px-6 relative">
            <div className="max-w-4xl mx-auto text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-500/10 rounded-full text-sm font-semibold text-blue-700 dark:text-blue-400 mb-8">
                <Sparkles className="w-4 h-4" />
                Trusted by {stats.totalOrganizations}+ companies
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 dark:text-white mb-6 leading-[1.1] tracking-tight">
                Turn Your Launch Into a
                <span className="block mt-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
                  Viral Movement
                </span>
              </h1>

              <p className="text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                Build anticipation, collect early adopters, and create viral growth with our powerful waitlist platform. No code required.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
                <button
                  onClick={onCreateWaitlist}
                  className="w-full sm:w-auto px-7 py-3.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 text-base font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 dark:shadow-white/10"
                >
                  Start For Free
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => document.getElementById('campaigns')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full sm:w-auto px-7 py-3.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-base font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
                >
                  See Examples
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span>Setup in 2 minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span>Free forever plan</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-6 text-center hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                  {stats.totalSignups.toLocaleString()}+
                </div>
                <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  People on Waitlists
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-6 text-center hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                  {stats.totalReferrals.toLocaleString()}+
                </div>
                <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Referrals Generated
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-6 text-center hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                  {stats.totalOrganizations}+
                </div>
                <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Active Campaigns
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 bg-slate-50 dark:bg-slate-900/50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-4">
                Everything You Need to Launch
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                Powerful features designed to maximize your pre-launch momentum
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <FeatureCard
                icon={<Zap className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
                title="Viral Referral System"
                description="Built-in referral mechanics that turn every signup into a growth opportunity. Users climb the waitlist by inviting friends."
                color="blue"
              />
              <FeatureCard
                icon={<BarChart3 className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />}
                title="Real-Time Analytics"
                description="Track every metric that matters. Monitor signups, referrals, conversion rates, and user engagement in real-time."
                color="cyan"
              />
              <FeatureCard
                icon={<Gift className="w-8 h-8 text-green-600 dark:text-green-400" />}
                title="Reward Tiers"
                description="Incentivize early adopters with milestone-based rewards. Create urgency and drive more signups with exclusive perks."
                color="green"
              />
              <FeatureCard
                icon={<Mail className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
                title="Email Campaigns"
                description="Keep your audience engaged with automated email sequences. Send updates, announcements, and personalized messages."
                color="purple"
              />
              <FeatureCard
                icon={<Globe className="w-8 h-8 text-orange-600 dark:text-orange-400" />}
                title="Custom Landing Pages"
                description="Beautiful, conversion-optimized landing pages that match your brand. Drag-and-drop builder included."
                color="orange"
              />
              <FeatureCard
                icon={<Lock className="w-8 h-8 text-red-600 dark:text-red-400" />}
                title="Enterprise Security"
                description="Bank-level security with SSL encryption, GDPR compliance, and secure data storage. Your data is safe with us."
                color="red"
              />
            </div>
          </div>
        </section>

        <section id="campaigns" className="py-24">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-500/10 rounded-full text-sm font-semibold text-green-700 dark:text-green-400 mb-6">
                <TrendingUp className="w-4 h-4" />
                Live Campaigns
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-4">
                Success Stories
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                See how companies are building momentum before launch
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
              </div>
            ) : campaigns.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Rocket className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Be the First</h3>
                <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-md mx-auto">
                  Launch your waitlist campaign and appear right here
                </p>
                <button
                  onClick={onCreateWaitlist}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                  Create Your Waitlist
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {campaigns.map((campaign, index) => (
                  <CampaignCard
                    key={campaign.organization_id}
                    campaign={campaign}
                    rank={index + 1}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="py-24 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 dark:from-slate-900 dark:via-blue-950/30 dark:to-slate-900 border-y border-slate-200 dark:border-slate-800">
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-6">
                Ready to Build Hype for Your Launch?
              </h2>
              <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto">
                Join thousands of businesses creating viral waitlist campaigns. Start collecting signups in under 2 minutes.
              </p>
              <button
                onClick={onCreateWaitlist}
                className="px-9 py-4 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 text-lg font-semibold rounded-xl shadow-xl shadow-slate-900/10 dark:shadow-white/10 hover:scale-105 transition-all inline-flex items-center gap-2.5"
              >
                Start Your Free Campaign
                <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
                No credit card required • Free forever plan available
              </p>
            </div>
          </div>
        </section>

        <footer className="py-12 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  © 2025 Waitlist Pro. All rights reserved.
                </span>
              </div>
              <div className="flex items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
                <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy</a>
                <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms</a>
                <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Support</a>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={(userId, email) => {
            setShowAuthModal(false);
            onLogin(userId, email);
          }}
          initialMode="signin"
        />
      )}
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

function FeatureCard({ icon, title, description, color }: FeatureCardProps) {
  const colorMap: Record<string, string> = {
    blue: 'hover:border-blue-300 dark:hover:border-blue-700',
    cyan: 'hover:border-cyan-300 dark:hover:border-cyan-700',
    green: 'hover:border-green-300 dark:hover:border-green-700',
    purple: 'hover:border-purple-300 dark:hover:border-purple-700',
    orange: 'hover:border-orange-300 dark:hover:border-orange-700',
    red: 'hover:border-red-300 dark:hover:border-red-700',
  };

  return (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-7 ${colorMap[color]} transition-all hover:shadow-lg`}>
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">
        {title}
      </h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
        {description}
      </p>
    </div>
  );
}

interface CampaignCardProps {
  campaign: WaitlistCampaign;
  rank: number;
}

function CampaignCard({ campaign, rank }: CampaignCardProps) {
  const getRankBadge = () => {
    if (rank === 1) return { bg: 'bg-gradient-to-r from-yellow-500 to-orange-500', text: 'text-white', icon: <Crown className="w-4 h-4" /> };
    if (rank === 2) return { bg: 'bg-gradient-to-r from-slate-400 to-slate-500', text: 'text-white', icon: <Star className="w-4 h-4" /> };
    if (rank === 3) return { bg: 'bg-gradient-to-r from-orange-500 to-red-500', text: 'text-white', icon: <Star className="w-4 h-4" /> };
    return { bg: 'bg-slate-200 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', icon: null };
  };

  const rankBadge = getRankBadge();

  const timeAgo = (date: string) => {
    const now = new Date();
    const created = new Date(date);
    const diffMs = now.getTime() - created.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
  };

  return (
    <a
      href={`/${campaign.organization_slug}`}
      className="block group"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-6 transition-all hover:shadow-lg hover:-translate-y-0.5">
        <div className="flex items-start gap-4 mb-4">
          {campaign.organization_logo ? (
            <img
              src={campaign.organization_logo}
              alt={campaign.organization_name}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-700"
              style={{ backgroundColor: `${campaign.primary_color}15` }}
            >
              <Rocket className="w-8 h-8" style={{ color: campaign.primary_color }} />
            </div>
          )}

          <div className={`${rankBadge.bg} ${rankBadge.text} px-3 py-1.5 rounded-lg font-bold text-sm flex items-center gap-1.5`}>
            {rankBadge.icon}
            #{rank}
          </div>
        </div>

        <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {campaign.organization_name}
        </h4>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
          {campaign.tagline}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Calendar className="w-4 h-4" />
            {timeAgo(campaign.created_at)}
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400" />
            <span className="font-bold text-slate-900 dark:text-white">
              {campaign.total_signups.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </a>
  );
}
