import { Crown, Star, Sparkles, Zap } from 'lucide-react';

interface RewardTier {
  name: string;
  icon: React.ReactNode;
  position: string;
  benefits: string[];
  color: string;
  bgColor: string;
}

export default function RewardTiers() {
  const tiers: RewardTier[] = [
    {
      name: 'Founder',
      icon: <Crown className="w-8 h-8" />,
      position: 'Top 10',
      benefits: [
        'Lifetime 70% discount',
        'Exclusive founder badge',
        'Priority support forever',
        'Early access to all features',
        'Monthly 1-on-1 consultation'
      ],
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'from-yellow-100 to-orange-100 dark:from-yellow-500/20 dark:to-orange-500/20 border-yellow-400 dark:border-yellow-500/50'
    },
    {
      name: 'VIP',
      icon: <Star className="w-8 h-8" />,
      position: 'Top 50',
      benefits: [
        'Lifetime 60% discount',
        'VIP badge',
        'Priority support',
        'Beta access',
        'Exclusive community'
      ],
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'from-purple-100 to-pink-100 dark:from-purple-500/20 dark:to-pink-500/20 border-purple-400 dark:border-purple-500/50'
    },
    {
      name: 'Early Bird',
      icon: <Sparkles className="w-8 h-8" />,
      position: 'Top 100',
      benefits: [
        '50% lifetime discount',
        'Early bird badge',
        'Priority onboarding',
        'Feature requests priority'
      ],
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'from-blue-100 to-cyan-100 dark:from-blue-500/20 dark:to-cyan-500/20 border-blue-400 dark:border-blue-500/50'
    },
    {
      name: 'Supporter',
      icon: <Zap className="w-8 h-8" />,
      position: 'Top 500',
      benefits: [
        '30% first year discount',
        'Supporter badge',
        'Community access',
        'Launch day priority'
      ],
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'from-green-100 to-emerald-100 dark:from-green-500/20 dark:to-emerald-500/20 border-green-400 dark:border-green-500/50'
    }
  ];

  return (
    <div className="py-8 sm:py-12">
      <div className="text-center mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">Reward Tiers</h2>
        <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg">
          The higher you climb, the better the rewards. Invite friends to unlock exclusive perks!
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {tiers.map((tier, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${tier.bgColor} backdrop-blur-sm rounded-2xl p-5 sm:p-6 border relative overflow-hidden group hover:scale-105 transition-transform`}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 dark:bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />

            <div className={`${tier.color} mb-4 relative z-10`}>
              {tier.icon}
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">{tier.name}</h3>

            <div className={`inline-block px-3 py-1 ${tier.color} bg-slate-900/5 dark:bg-white/10 rounded-full text-sm font-semibold mb-4`}>
              {tier.position}
            </div>

            <ul className="space-y-2">
              {tier.benefits.map((benefit, i) => (
                <li key={i} className="text-slate-700 dark:text-slate-300 text-sm flex items-start gap-2">
                  <span className={`${tier.color} mt-1 font-bold`}>•</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
