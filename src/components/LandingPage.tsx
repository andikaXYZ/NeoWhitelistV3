import { Rocket, Users, Gift, TrendingUp, Sparkles, Zap, BarChart3, Shield } from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import RewardTiers from './RewardTiers';
import Leaderboard from './Leaderboard';
import ThemeToggle from './ThemeToggle';
import AnimatedBackground from './AnimatedBackground';

interface LandingPageProps {
  onJoinWaitlist: () => void;
}

export default function LandingPage({ onJoinWaitlist }: LandingPageProps) {
  const launchDate = new Date('2025-12-31T00:00:00');

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors relative overflow-hidden">
      {/* Animated Background */}
      <AnimatedBackground />

      {/* Navbar */}
      <nav className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 relative z-20">
        <div className="flex items-center justify-between glass-effect-strong rounded-2xl px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-lg opacity-60 animate-pulse-glow" />
              <Rocket className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 dark:text-cyan-400 relative animate-float" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold gradient-text">Neo Whitelist</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <button
              onClick={onJoinWaitlist}
              className="btn-primary text-sm sm:text-base"
            >
              Join Waitlist
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container mx-auto px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <div className="text-center mb-16 sm:mb-24 animate-fade-in">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 glass-effect-strong rounded-full text-sm font-bold mb-8 text-blue-600 dark:text-cyan-400 shadow-glow animate-bounce-soft">
            <Sparkles className="w-5 h-5 animate-glow" />
            <span>Product Launch Platform</span>
            <div className="w-2 h-2 bg-blue-500 dark:bg-cyan-400 rounded-full animate-pulse" />
          </div>

          {/* Main Heading */}
          <h2 className="text-5xl sm:text-6xl md:text-8xl font-black text-slate-900 dark:text-white mb-8 leading-tight text-balance px-4">
            Build <span className="gradient-text">Viral Hype</span>
            <br />
            Before You Launch
          </h2>

          {/* Subheading */}
          <p className="text-xl sm:text-2xl text-slate-600 dark:text-slate-300 mb-12 max-w-3xl mx-auto text-balance px-4 leading-relaxed">
            Create stunning waitlist pages with <span className="text-blue-600 dark:text-cyan-400 font-semibold">built-in referral mechanics</span>.
            Turn every signup into your marketing team.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <button
              onClick={onJoinWaitlist}
              className="btn-primary text-lg w-full sm:w-auto"
            >
              <span className="flex items-center gap-2">
                <Rocket className="w-5 h-5" />
                Start Your Waitlist Free
              </span>
            </button>
            <button
              className="btn-secondary text-lg w-full sm:w-auto"
            >
              <span className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                View Live Demo
              </span>
            </button>
          </div>

          {/* Social Proof */}
          <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 border-2 border-white dark:border-slate-950" />
              ))}
            </div>
            <span>Join <strong className="text-slate-700 dark:text-slate-300">1,200+</strong> businesses waiting</span>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="mb-20 animate-scale-in" style={{ animationDelay: '0.2s' }}>
          <CountdownTimer launchDate={launchDate} />
        </div>

        {/* Bento Grid Features */}
        <div className="mb-20 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="text-center mb-12">
            <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Everything You Need to <span className="gradient-text">Go Viral</span>
            </h3>
            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Built-in features that turn your waitlist into a growth machine
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature Card 1 - Large */}
            <div className="bento-card md:col-span-2">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-500/10 dark:bg-blue-500/20 rounded-2xl">
                  <Zap className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h4 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
                    Viral Referral Engine
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 mb-4">
                    Every signup gets a unique referral link. Users climb the waitlist by inviting friends. Built-in gamification with rewards, leaderboards, and social sharing.
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium">
                      Referral Tracking
                    </span>
                    <span className="px-3 py-1 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 rounded-lg text-sm font-medium">
                      Social Sharing
                    </span>
                    <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium">
                      Leaderboards
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Card 2 */}
            <BentoCard
              icon={<Users className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />}
              title="Multi-Tenant SaaS"
              description="Each organization gets isolated data, custom branding, and their own landing page URL."
              gradient="from-cyan-500/10 to-blue-500/10"
            />

            {/* Feature Card 3 */}
            <BentoCard
              icon={<BarChart3 className="w-8 h-8 text-purple-600 dark:text-purple-400" />}
              title="Real-Time Analytics"
              description="UTM tracking, device analytics, geographic data, and conversion metrics in beautiful dashboards."
              gradient="from-purple-500/10 to-pink-500/10"
            />

            {/* Feature Card 4 */}
            <BentoCard
              icon={<Gift className="w-8 h-8 text-pink-600 dark:text-pink-400" />}
              title="Reward Tiers"
              description="Gamify your waitlist with milestone rewards. Unlock badges, discounts, and exclusive perks."
              gradient="from-pink-500/10 to-purple-500/10"
            />

            {/* Feature Card 5 */}
            <BentoCard
              icon={<Shield className="w-8 h-8 text-green-600 dark:text-green-400" />}
              title="Enterprise Security"
              description="Row-level security, data isolation, and compliance-ready infrastructure built on PostgreSQL."
              gradient="from-green-500/10 to-emerald-500/10"
            />
          </div>
        </div>

        <RewardTiers />

        <div className="my-16">
          <Leaderboard />
        </div>

        {/* Final CTA */}
        <div className="relative overflow-hidden glass-effect-strong rounded-3xl p-12 sm:p-16 text-center animate-scale-in">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-cyan-500/10 to-purple-500/10 animate-gradient-bg" />

          {/* Content */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 dark:bg-blue-500/30 rounded-full text-sm font-semibold mb-6 text-blue-700 dark:text-blue-300">
              <TrendingUp className="w-4 h-4" />
              <span>Limited Early Access</span>
            </div>

            <h3 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white mb-6">
              Join the <span className="gradient-text">First 100</span>
            </h3>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              Get <strong className="text-blue-600 dark:text-cyan-400">50% lifetime discount</strong>, priority support, exclusive features, and direct input on the roadmap.
            </p>

            <button
              onClick={onJoinWaitlist}
              className="btn-primary text-xl"
            >
              <span className="flex items-center gap-3">
                <Rocket className="w-6 h-6" />
                Secure Your Spot Now
              </span>
            </button>

            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              ✨ No credit card required • 🚀 Launch in 5 minutes
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 sm:px-6 py-12 relative z-10">
        <div className="glass-effect rounded-2xl p-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 blur-lg opacity-40" />
                <Rocket className="w-8 h-8 text-blue-600 dark:text-cyan-400 relative" />
              </div>
              <span className="text-lg font-bold gradient-text">Neo Whitelist</span>
            </div>

            <div className="text-center sm:text-right text-slate-500 dark:text-slate-400">
              <p className="text-sm">© 2025 Neo Whitelist. All rights reserved.</p>
              <p className="text-xs mt-1">Built with ❤️ for Hackathon 2025</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Bento Card Component
function BentoCard({
  icon,
  title,
  description,
  gradient
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
}) {
  return (
    <div className="bento-card group">
      <div className={`mb-4 p-3 bg-gradient-to-br ${gradient} rounded-2xl inline-block group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
      <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
        {title}
      </h4>
      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
