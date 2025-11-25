import { useState } from 'react';
import { Rocket, Users, Gift, TrendingUp, Sparkles } from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import RewardTiers from './RewardTiers';
import Leaderboard from './Leaderboard';
import ThemeToggle from './ThemeToggle';

interface LandingPageProps {
  onJoinWaitlist: () => void;
}

export default function LandingPage({ onJoinWaitlist }: LandingPageProps) {
  const launchDate = new Date('2025-12-31T00:00:00');

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-blue-50 dark:from-slate-950 dark:via-blue-950 dark:to-slate-950 transition-colors">
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.02] dark:opacity-[0.05]" />
      <nav className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-xl opacity-50 animate-pulse-slow" />
              <Rocket className="w-7 h-7 sm:w-8 sm:h-8 text-blue-500 dark:text-cyan-400 relative" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 dark:from-blue-400 dark:via-cyan-400 dark:to-blue-500">Neo Whitelist</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <button
              onClick={onJoinWaitlist}
              className="px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm sm:text-base font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
            >
              Join Waitlist
            </button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <div className="text-center mb-12 sm:mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 glass-effect rounded-full text-sm font-semibold mb-6 text-blue-600 dark:text-cyan-400">
            <Sparkles className="w-4 h-4 animate-glow" />
            Coming Soon
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6 leading-tight text-balance">
            The Waitlist Platform
            <br />
            <span className="gradient-text">
              For Product Launches
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto text-balance px-4">
            Create custom waitlist landing pages with viral referral systems. Track analytics, manage campaigns, and build hype before launch.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={onJoinWaitlist}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-lg font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
            >
              Start Your Waitlist
            </button>
          </div>
        </div>

        <div className="mb-16">
          <CountdownTimer launchDate={launchDate} />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-20 animate-slide-up">
          <FeatureCard
            icon={<Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-500 dark:text-blue-400" />}
            title="Multi-Tenant SaaS"
            description="Each business gets their own custom landing page, branding, and admin dashboard."
          />
          <FeatureCard
            icon={<TrendingUp className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-500 dark:text-cyan-400" />}
            title="Viral Referral System"
            description="Built-in referral mechanics. Users climb the waitlist by inviting friends."
          />
          <FeatureCard
            icon={<Gift className="w-10 h-10 sm:w-12 sm:h-12 text-purple-500 dark:text-purple-400" />}
            title="Complete Analytics"
            description="UTM tracking, time-series charts, conversion metrics, and geographic data."
          />
        </div>

        <RewardTiers />

        <div className="my-16">
          <Leaderboard />
        </div>

        <div className="glass-effect rounded-2xl p-8 sm:p-12 text-center animate-slide-up">
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Be Among the First 100
          </h3>
          <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-xl mx-auto text-balance">
            Early members get lifetime access at 50% off, priority support, and exclusive features
          </p>
          <button
            onClick={onJoinWaitlist}
            className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-lg font-semibold rounded-xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-all duration-300 hover:scale-105"
          >
            Join the Waitlist Now
          </button>
        </div>
      </main>

      <footer className="container mx-auto px-4 sm:px-6 py-8 border-t border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 relative z-10">
        <p>© 2025 Neo Whitelist. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="card group hover:scale-105">
      <div className="mb-4 transform group-hover:scale-110 transition-transform duration-300">{icon}</div>
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-3">{title}</h3>
      <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">{description}</p>
    </div>
  );
}
