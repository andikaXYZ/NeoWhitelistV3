import { useState, useEffect } from 'react';
import { Rocket, Users, Gift, TrendingUp, Sparkles } from 'lucide-react';
import { Organization } from '../lib/organizations';
import { supabase } from '../lib/supabase';
import CountdownTimer from './CountdownTimer';
import RewardTiers from './RewardTiers';
import Leaderboard from './Leaderboard';
import ThemeToggle from './ThemeToggle';

interface OrgLandingPageProps {
  organization: Organization;
  onJoinWaitlist: () => void;
}

export default function OrgLandingPage({ organization, onJoinWaitlist }: OrgLandingPageProps) {
  const launchDate = organization.launch_date
    ? new Date(organization.launch_date)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const primaryColor = organization.primary_color || '#3B82F6';
  const secondaryColor = organization.secondary_color || '#06B6D4';

  useEffect(() => {
    const trackPageView = async () => {
      try {
        const { data } = await supabase
          .from('organizations')
          .select('link_clicks')
          .eq('id', organization.id)
          .single();

        if (data) {
          await supabase
            .from('organizations')
            .update({ link_clicks: (data.link_clicks || 0) + 1 })
            .eq('id', organization.id);
        }
      } catch (error) {
        console.error('Error tracking page view:', error);
      }
    };

    trackPageView();
  }, [organization.id]);

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-blue-50 dark:from-slate-950 dark:via-blue-950 dark:to-slate-950 transition-colors"
      style={{
        background: `linear-gradient(135deg, ${primaryColor}05 0%, ${secondaryColor}05 100%)`,
      }}
    >
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] dark:opacity-[0.05]" />
      <nav className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            {organization.logo_url ? (
              <img
                src={organization.logo_url}
                alt={organization.name}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover"
              />
            ) : (
              <div className="relative">
                <div
                  className="absolute inset-0 blur-xl opacity-50 animate-pulse-slow"
                  style={{ backgroundColor: primaryColor }}
                />
                <Rocket
                  className="w-7 h-7 sm:w-8 sm:h-8 relative"
                  style={{ color: primaryColor }}
                />
              </div>
            )}
            <h1
              className="text-xl sm:text-2xl font-bold"
              style={{
                background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {organization.name}
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <button
              onClick={onJoinWaitlist}
              className="px-4 sm:px-6 py-2 sm:py-2.5 text-white text-sm sm:text-base font-semibold rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105"
              style={{
                background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})`,
                boxShadow: `0 4px 14px 0 ${primaryColor}50`,
              }}
            >
              Join Waitlist
            </button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <div className="text-center mb-12 sm:mb-16 animate-fade-in">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 glass-effect rounded-full text-sm font-semibold mb-6"
            style={{ color: primaryColor }}
          >
            <Sparkles className="w-4 h-4 animate-glow" />
            Coming Soon
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 leading-tight text-balance">
            {organization.tagline.split(' ').slice(0, -2).join(' ')}
            <br />
            <span
              className="gradient-text"
              style={{
                background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {organization.tagline.split(' ').slice(-2).join(' ')}
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto text-balance px-4">
            {organization.description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={onJoinWaitlist}
              className="w-full sm:w-auto px-8 py-4 text-white text-lg font-semibold rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105"
              style={{
                background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})`,
                boxShadow: `0 10px 25px -5px ${primaryColor}50`,
              }}
            >
              Get Early Access
            </button>
          </div>
        </div>

        {organization.launch_date && (
          <div className="mb-16">
            <CountdownTimer launchDate={launchDate} />
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-20 animate-slide-up">
          <FeatureCard
            icon={<Users className="w-10 h-10 sm:w-12 sm:h-12" style={{ color: primaryColor }} />}
            title="Viral Referral System"
            description="Turn your waitlist into a growth engine. Users climb the list by inviting friends."
          />
          <FeatureCard
            icon={<TrendingUp className="w-10 h-10 sm:w-12 sm:h-12" style={{ color: secondaryColor }} />}
            title="Real-time Analytics"
            description="Track signups, referrals, and engagement with detailed analytics dashboard."
          />
          <FeatureCard
            icon={<Gift className="w-10 h-10 sm:w-12 sm:h-12" style={{ color: primaryColor }} />}
            title="Reward Your Fans"
            description="Give early access, exclusive perks, or special pricing to top referrers."
          />
        </div>

        <RewardTiers />

        <div className="my-16">
          <Leaderboard organizationId={organization.id} />
        </div>

        <div className="glass-effect rounded-2xl p-8 sm:p-12 text-center animate-slide-up">
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Be Among the First 100
          </h3>
          <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-xl mx-auto text-balance">
            Join our exclusive waitlist today and get priority access when we launch
          </p>
          <button
            onClick={onJoinWaitlist}
            className="px-8 py-4 text-white text-lg font-semibold rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105"
            style={{
              background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})`,
            }}
          >
            Join Now
          </button>
        </div>
      </main>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="glass-effect rounded-2xl p-6 sm:p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-slate-600 dark:text-slate-400">{description}</p>
    </div>
  );
}
