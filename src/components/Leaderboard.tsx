import { useState, useEffect } from 'react';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';
import { supabase, WaitlistEntry } from '../lib/supabase';

interface LeaderboardProps {
  organizationId?: string;
}

export default function Leaderboard({ organizationId }: LeaderboardProps) {
  const [topReferrers, setTopReferrers] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, [organizationId]);

  const loadLeaderboard = async () => {
    try {
      let query = supabase
        .from('waitlist_entries')
        .select('*')
        .order('referral_count', { ascending: false })
        .limit(10);

      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTopReferrers(data || []);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-400" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-300" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />;
      default:
        return <Award className="w-5 h-5 text-slate-400" />;
    }
  };

  const getRankBadge = (rank: number) => {
    const badges = [
      'bg-gradient-to-r from-yellow-400 to-orange-500 text-white',
      'bg-gradient-to-r from-slate-300 to-slate-400 text-slate-900 dark:from-gray-300 dark:to-gray-400',
      'bg-gradient-to-r from-amber-600 to-amber-700 text-white',
    ];
    return badges[rank - 1] || 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300';
  };

  if (loading) {
    return (
      <div className="card p-8">
        <p className="text-slate-600 dark:text-slate-300 text-center">Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="w-7 h-7 sm:w-8 sm:h-8 text-blue-500 dark:text-blue-400" />
        <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Top Referrers</h3>
      </div>

      <p className="text-slate-600 dark:text-slate-300 mb-8">
        These champions are climbing the list by inviting friends!
      </p>

      <div className="space-y-3">
        {topReferrers.map((entry, index) => (
          <div
            key={entry.id}
            className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl transition-all ${
              index < 3 ? 'bg-slate-100 dark:bg-slate-700/70' : 'bg-slate-50 dark:bg-slate-700/40'
            } ${index === 0 ? 'ring-2 ring-yellow-400/50' : ''}`}
          >
            <div className={`flex items-center justify-center w-12 h-12 rounded-full ${getRankBadge(index + 1)}`}>
              {index < 3 ? (
                getRankIcon(index + 1)
              ) : (
                <span className="font-bold">#{index + 1}</span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-slate-900 dark:text-white font-semibold truncate">{entry.name}</p>
                {index === 0 && (
                  <span className="px-2 py-1 bg-yellow-400/20 dark:bg-yellow-400/20 text-yellow-600 dark:text-yellow-400 text-xs rounded font-semibold">
                    Champion
                  </span>
                )}
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Position #{entry.position}</p>
            </div>

            <div className="text-right">
              <p className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">{entry.referral_count}</p>
              <p className="text-slate-500 dark:text-slate-400 text-xs">referrals</p>
            </div>
          </div>
        ))}
      </div>

      {topReferrers.length === 0 && (
        <div className="text-center py-8">
          <p className="text-slate-500 dark:text-slate-400">No referrals yet. Be the first champion!</p>
        </div>
      )}
    </div>
  );
}
