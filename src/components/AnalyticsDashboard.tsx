import { useState, useEffect } from 'react';
import { BarChart3, Users, TrendingUp, Mail, Globe, Monitor, Smartphone, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AnalyticsData {
  totalSignups: number;
  todaySignups: number;
  weekSignups: number;
  conversionRate: number;
  referralRate: number;
  topSources: { source: string; count: number }[];
  deviceBreakdown: { device: string; count: number }[];
  geographicData: { country: string; count: number }[];
}

interface AnalyticsDashboardProps {
  organizationId: string;
}

export default function AnalyticsDashboard({ organizationId }: AnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalSignups: 0,
    todaySignups: 0,
    weekSignups: 0,
    conversionRate: 0,
    referralRate: 0,
    topSources: [],
    deviceBreakdown: [],
    geographicData: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (organizationId) {
      loadAnalytics();
    }
  }, [organizationId]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const { data: entries } = await supabase
        .from('waitlist_entries')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false });

      const { data: events } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false});

      if (entries) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const todaySignups = entries.filter(e => new Date(e.created_at) >= today).length;
        const weekSignups = entries.filter(e => new Date(e.created_at) >= weekAgo).length;
        const withReferrals = entries.filter(e => e.referral_count > 0).length;
        const referralRate = entries.length > 0 ? (withReferrals / entries.length) * 100 : 0;

        const sourceMap = new Map<string, number>();
        const deviceMap = new Map<string, number>();
        const countryMap = new Map<string, number>();

        events?.forEach(event => {
          if (event.utm_source) {
            sourceMap.set(event.utm_source, (sourceMap.get(event.utm_source) || 0) + 1);
          }
          if (event.device) {
            deviceMap.set(event.device, (deviceMap.get(event.device) || 0) + 1);
          }
          if (event.country) {
            countryMap.set(event.country, (countryMap.get(event.country) || 0) + 1);
          }
        });

        const topSources = Array.from(sourceMap.entries())
          .map(([source, count]) => ({ source, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        const deviceBreakdown = Array.from(deviceMap.entries())
          .map(([device, count]) => ({ device, count }))
          .sort((a, b) => b.count - a.count);

        const geographicData = Array.from(countryMap.entries())
          .map(([country, count]) => ({ country, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);

        setAnalytics({
          totalSignups: entries.length,
          todaySignups,
          weekSignups,
          conversionRate: 0,
          referralRate: parseFloat(referralRate.toFixed(1)),
          topSources,
          deviceBreakdown,
          geographicData,
        });
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-4">
        <MetricCard
          icon={<Users className="w-6 h-6 text-blue-400" />}
          label="Total Signups"
          value={analytics.totalSignups.toString()}
          trend={`+${analytics.todaySignups} today`}
        />
        <MetricCard
          icon={<TrendingUp className="w-6 h-6 text-green-400" />}
          label="This Week"
          value={analytics.weekSignups.toString()}
          trend={`${analytics.referralRate}% referral rate`}
        />
        <MetricCard
          icon={<Mail className="w-6 h-6 text-cyan-400" />}
          label="Email Opens"
          value="N/A"
          trend="Coming soon"
        />
        <MetricCard
          icon={<BarChart3 className="w-6 h-6 text-purple-400" />}
          label="Conversion"
          value={`${analytics.conversionRate}%`}
          trend="From visitors"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Top Traffic Sources</h3>
          </div>
          <div className="space-y-3">
            {analytics.topSources.length > 0 ? (
              analytics.topSources.map((source, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-slate-300">{source.source || 'Direct'}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{
                          width: `${(source.count / analytics.totalSignups) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-white font-semibold w-12 text-right">{source.count}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-sm">No traffic data available yet</p>
            )}
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Monitor className="w-5 h-5 text-green-400" />
            <h3 className="text-lg font-semibold text-white">Device Breakdown</h3>
          </div>
          <div className="space-y-3">
            {analytics.deviceBreakdown.length > 0 ? (
              analytics.deviceBreakdown.map((device, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {device.device === 'mobile' ? (
                      <Smartphone className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Monitor className="w-4 h-4 text-slate-400" />
                    )}
                    <span className="text-slate-300 capitalize">{device.device || 'Desktop'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{
                          width: `${(device.count / analytics.totalSignups) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-white font-semibold w-12 text-right">{device.count}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-sm">No device data available yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Geographic Distribution</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {analytics.geographicData.length > 0 ? (
            analytics.geographicData.map((geo, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                <span className="text-slate-300">{geo.country || 'Unknown'}</span>
                <span className="text-white font-semibold">{geo.count} signups</span>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-sm col-span-2">No geographic data available yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
}

function MetricCard({ icon, label, value, trend }: MetricCardProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
      <div className="flex items-center justify-between mb-2">
        <div className="p-2 bg-slate-900/50 rounded-lg">{icon}</div>
      </div>
      <p className="text-slate-400 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-white mb-1">{value}</p>
      <p className="text-xs text-slate-500">{trend}</p>
    </div>
  );
}
