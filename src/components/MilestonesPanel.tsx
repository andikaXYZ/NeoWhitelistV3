import { useState, useEffect } from 'react';
import { Award, Crown, Star, Zap, TrendingUp, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Milestone {
  id: string;
  name: string;
  description: string;
  referrals_required: number;
  reward_type: string;
  reward_value: string;
  active: boolean;
}

interface RewardTier {
  id: string;
  name: string;
  referrals_required: number;
  reward_description: string;
  badge_color: string;
  icon: string;
  position: number;
}

interface UserReward {
  id: string;
  tier_id: string;
  earned_at: string;
}

interface MilestonesPanelProps {
  userEmail?: string;
  userReferrals?: number;
}

export default function MilestonesPanel({ userEmail, userReferrals = 0 }: MilestonesPanelProps) {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [rewardTiers, setRewardTiers] = useState<RewardTier[]>([]);
  const [userRewards, setUserRewards] = useState<UserReward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMilestones();
  }, [userEmail]);

  const loadMilestones = async () => {
    setLoading(true);
    try {
      const { data: milestonesData } = await supabase
        .from('milestones')
        .select('*')
        .eq('active', true)
        .order('referrals_required', { ascending: true });

      const { data: tiersData } = await supabase
        .from('reward_tiers')
        .select('*')
        .eq('active', true)
        .order('position', { ascending: true });

      if (milestonesData) setMilestones(milestonesData);
      if (tiersData) setRewardTiers(tiersData);

      if (userEmail) {
        const { data: userData } = await supabase
          .from('waitlist_entries')
          .select('id')
          .eq('email', userEmail)
          .maybeSingle();

        if (userData) {
          const { data: rewardsData } = await supabase
            .from('user_rewards')
            .select('*')
            .eq('entry_id', userData.id);

          if (rewardsData) setUserRewards(rewardsData);
        }
      }
    } catch (error) {
      console.error('Error loading milestones:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIconComponent = (iconName: string) => {
    const icons: Record<string, any> = {
      award: Award,
      crown: Crown,
      star: Star,
      zap: Zap,
    };
    return icons[iconName] || Award;
  };

  const getBadgeColorClass = (color: string) => {
    const colors: Record<string, string> = {
      green: 'bg-green-500/20 text-green-300 border-green-500/30',
      orange: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      gray: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
      yellow: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      purple: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      blue: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    };
    return colors[color] || colors.blue;
  };

  const isUnlocked = (requiredReferrals: number) => {
    return userReferrals >= requiredReferrals;
  };

  const hasEarnedTier = (tierId: string) => {
    return userRewards.some(r => r.tier_id === tierId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-bold text-white mb-4">Reward Tiers</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewardTiers.map((tier) => {
            const Icon = getIconComponent(tier.icon);
            const unlocked = isUnlocked(tier.referrals_required);
            const earned = hasEarnedTier(tier.id);

            return (
              <div
                key={tier.id}
                className={`relative p-6 rounded-2xl border transition-all ${
                  unlocked
                    ? `${getBadgeColorClass(tier.badge_color)} border`
                    : 'bg-slate-800/30 border-slate-700 opacity-60'
                }`}
              >
                {earned && (
                  <div className="absolute top-3 right-3">
                    <Check className="w-5 h-5 text-green-400" />
                  </div>
                )}
                <div className="flex items-center gap-3 mb-3">
                  <Icon className={`w-8 h-8 ${unlocked ? '' : 'text-slate-500'}`} />
                  <h4 className={`text-lg font-bold ${unlocked ? '' : 'text-slate-400'}`}>
                    {tier.name}
                  </h4>
                </div>
                <p className={`text-sm mb-3 ${unlocked ? 'text-slate-300' : 'text-slate-500'}`}>
                  {tier.reward_description}
                </p>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${unlocked ? '' : 'text-slate-500'}`}>
                    {tier.referrals_required} referrals
                  </span>
                  {unlocked ? (
                    <span className="text-xs font-semibold text-green-400">Unlocked!</span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      {tier.referrals_required - userReferrals} more needed
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold text-white mb-4">Milestones</h3>
        <div className="space-y-3">
          {milestones.map((milestone) => {
            const unlocked = isUnlocked(milestone.referrals_required);
            const progress = Math.min((userReferrals / milestone.referrals_required) * 100, 100);

            return (
              <div
                key={milestone.id}
                className={`p-5 rounded-xl border transition-all ${
                  unlocked
                    ? 'bg-blue-500/10 border-blue-500/30'
                    : 'bg-slate-800/30 border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-bold ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                        {milestone.name}
                      </h4>
                      {unlocked && <Check className="w-5 h-5 text-green-400" />}
                    </div>
                    <p className={`text-sm ${unlocked ? 'text-slate-300' : 'text-slate-500'}`}>
                      {milestone.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${unlocked ? 'text-blue-300' : 'text-slate-500'}`}>
                      {milestone.referrals_required} refs
                    </p>
                    <p className="text-xs text-slate-500 capitalize">{milestone.reward_type}</p>
                  </div>
                </div>
                <div className="relative h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`absolute h-full transition-all duration-500 ${
                      unlocked ? 'bg-blue-500' : 'bg-slate-600'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  {unlocked ? (
                    <>Completed! {milestone.reward_value}</>
                  ) : (
                    <>
                      {userReferrals} / {milestone.referrals_required} referrals
                    </>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
