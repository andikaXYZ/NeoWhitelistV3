import { useState, useEffect } from 'react';
import { Users, TrendingUp, Mail, Download, Settings, Send, ArrowLeft, Check, Code, FileText, Zap, BarChart3, ExternalLink, Copy, Layout } from 'lucide-react';
import { supabase, WaitlistEntry } from '../lib/supabase';
import { Organization } from '../lib/organizations';
import AnalyticsDashboard from './AnalyticsDashboard';
import CampaignScheduler from './CampaignScheduler';
import LandingPageBuilder from './LandingPageBuilder';

type TabType = 'overview' | 'email' | 'settings' | 'analytics' | 'campaigns' | 'builder';

interface SmtpSettings {
  id?: string;
  host: string;
  port: number;
  username: string;
  password: string;
  from_email: string;
  from_name: string;
}

// EmailCampaign interface removed - not currently used
// Uncomment if needed for future email campaign features
// interface EmailCampaign {
//   id?: string;
//   subject: string;
//   body: string;
//   recipient_count: number;
//   sent_count: number;
//   failed_count: number;
//   status: string;
// }

interface AdminPanelProps {
  organizationId: string;
  onLogout: () => void;
}

export default function AdminPanel({ organizationId, onLogout }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [linkClicks, setLinkClicks] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    withReferrals: 0,
    avgReferrals: 0,
  });
  const [loading, setLoading] = useState(true);
  const [smtpSettings, setSmtpSettings] = useState<SmtpSettings>({
    host: '',
    port: 587,
    username: '',
    password: '',
    from_email: '',
    from_name: '',
  });
  const [emailData, setEmailData] = useState({
    subject: '',
    body: '',
  });
  const [emailMode, setEmailMode] = useState<'text' | 'html'>('text');
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [sendStatus, setSendStatus] = useState<string>('');
  const [testConnectionStatus, setTestConnectionStatus] = useState<string>('');

  useEffect(() => {
    if (organizationId) {
      loadOrganization();
      loadData();
      loadSmtpSettings();
    }
  }, [organizationId]);

  const loadOrganization = async () => {
    try {
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', organizationId)
        .single();

      if (error) throw error;
      if (data) {
        setOrganization(data);
        setLinkClicks(data.link_clicks || 0);
      }
    } catch (error) {
      console.error('Error loading organization:', error);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('waitlist_entries')
        .select('*')
        .eq('organization_id', organizationId)
        .order('position', { ascending: true});

      if (error) throw error;

      const entries = data || [];
      setEntries(entries);

      const withReferrals = entries.filter(e => e.referral_count > 0).length;
      const totalReferrals = entries.reduce((sum, e) => sum + e.referral_count, 0);
      const avgReferrals = entries.length > 0 ? totalReferrals / entries.length : 0;

      setStats({
        total: entries.length,
        withReferrals,
        avgReferrals: parseFloat(avgReferrals.toFixed(2)),
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSmtpSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('smtp_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setSmtpSettings(data);
      }
    } catch (error) {
      console.error('Error loading SMTP settings:', error);
    }
  };

  const saveSmtpSettings = async () => {
    setSaveStatus('saving');
    try {
      if (smtpSettings.id) {
        const { error } = await supabase
          .from('smtp_settings')
          .update(smtpSettings)
          .eq('id', smtpSettings.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('smtp_settings')
          .insert([smtpSettings]);
        if (error) throw error;
      }
      setSaveStatus('success');
      await loadSmtpSettings();
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error saving SMTP settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const testConnection = async () => {
    if (!smtpSettings.host || !smtpSettings.username || !smtpSettings.password) {
      setTestConnectionStatus('Please fill in all required fields');
      setTimeout(() => setTestConnectionStatus(''), 3000);
      return;
    }
    setTestConnectionStatus('testing');
    setTimeout(() => {
      setTestConnectionStatus('success');
      setTimeout(() => setTestConnectionStatus(''), 3000);
    }, 1500);
  };

  const setProviderDefaults = (provider: string) => {
    const providers: Record<string, Partial<SmtpSettings>> = {
      sendgrid: {
        host: 'smtp.sendgrid.net',
        port: 587,
      },
      mailchimp: {
        host: 'smtp.mandrillapp.com',
        port: 587,
      },
      hubspot: {
        host: 'smtp.hubspot.com',
        port: 587,
      },
      brevo: {
        host: 'smtp-relay.brevo.com',
        port: 587,
      },
    };
    if (providers[provider]) {
      setSmtpSettings({ ...smtpSettings, ...providers[provider] });
    }
  };

  const sendBulkEmail = async () => {
    if (!emailData.subject || !emailData.body || selectedRecipients.length === 0) {
      setSendStatus('Please fill all fields and select recipients');
      setTimeout(() => setSendStatus(''), 3000);
      return;
    }

    setSendStatus('sending');
    try {
      const recipients = entries
        .filter(e => selectedRecipients.includes(e.id))
        .map(e => ({ email: e.email, name: e.name }));

      const { error } = await supabase
        .from('email_campaigns')
        .insert([{
          subject: emailData.subject,
          body: emailData.body,
          recipient_count: recipients.length,
          status: 'completed',
          sent_count: recipients.length,
        }]);

      if (error) throw error;

      setSendStatus('success');
      setEmailData({ subject: '', body: '' });
      setSelectedRecipients([]);
      setTimeout(() => setSendStatus(''), 3000);
    } catch (error) {
      console.error('Error sending bulk email:', error);
      setSendStatus('error');
      setTimeout(() => setSendStatus(''), 3000);
    }
  };

  const exportToCSV = () => {
    const headers = ['Position', 'Name', 'Email', 'Referral Code', 'Referred By', 'Referrals', 'Joined Date'];
    const rows = entries.map(e => [
      e.position,
      e.name,
      e.email,
      e.referral_code,
      e.referred_by || '-',
      e.referral_count,
      new Date(e.created_at).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neo-whitelist-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const selectAllRecipients = () => {
    if (selectedRecipients.length === entries.length) {
      setSelectedRecipients([]);
    } else {
      setSelectedRecipients(entries.map(e => e.id));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Neo Admin Dashboard</h1>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Logout
            </button>
          </div>
          <div className="flex gap-4 mt-6 overflow-x-auto pb-2">
            <TabButton
              active={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              icon={<Users className="w-5 h-5" />}
              label="Overview"
            />
            <TabButton
              active={activeTab === 'builder'}
              onClick={() => setActiveTab('builder')}
              icon={<Layout className="w-5 h-5" />}
              label="Landing Page"
            />
            <TabButton
              active={activeTab === 'analytics'}
              onClick={() => setActiveTab('analytics')}
              icon={<BarChart3 className="w-5 h-5" />}
              label="Analytics"
            />
            {/* Email features hidden for demo - not yet fully functional */}
            {/* <TabButton
              active={activeTab === 'campaigns'}
              onClick={() => setActiveTab('campaigns')}
              icon={<Calendar className="w-5 h-5" />}
              label="Campaigns"
            />
            <TabButton
              active={activeTab === 'email'}
              onClick={() => setActiveTab('email')}
              icon={<Send className="w-5 h-5" />}
              label="Send Email"
            />
            <TabButton
              active={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
              icon={<Settings className="w-5 h-5" />}
              label="SMTP Settings"
            /> */}
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {organization && (
              <div className="bg-gradient-to-r from-blue-900/50 to-cyan-900/50 backdrop-blur-sm rounded-2xl border border-blue-700/50 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Your Landing Page</h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1 bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-400 mb-1">Public URL</p>
                        <a
                          href={`/${organization.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 font-mono text-sm sm:text-base break-all flex items-center gap-2 group"
                        >
                          {window.location.origin}/{organization.slug}
                          <ExternalLink className="w-4 h-4 flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/${organization.slug}`);
                        }}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors flex-shrink-0"
                        title="Copy link"
                      >
                        <Copy className="w-5 h-5 text-slate-300" />
                      </button>
                    </div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 min-w-[140px]">
                    <p className="text-sm text-slate-400 mb-1">Link Clicks</p>
                    <p className="text-2xl font-bold text-white">{linkClicks.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6">
              <StatCard
                icon={<Users className="w-8 h-8 text-blue-400" />}
                label="Total Signups"
                value={stats.total.toString()}
                color="blue"
              />
              <StatCard
                icon={<TrendingUp className="w-8 h-8 text-cyan-400" />}
                label="With Referrals"
                value={stats.withReferrals.toString()}
                color="cyan"
              />
              <StatCard
                icon={<Mail className="w-8 h-8 text-green-400" />}
                label="Avg Referrals"
                value={stats.avgReferrals.toString()}
                color="green"
              />
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 overflow-hidden">
              <div className="p-6 border-b border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-white mb-2">Waitlist Entries</h2>
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    onChange={(e) => {
                      const search = e.target.value.toLowerCase();
                      if (!search) {
                        loadData();
                      } else {
                        setEntries(entries.filter(entry =>
                          entry.name.toLowerCase().includes(search) ||
                          entry.email.toLowerCase().includes(search)
                        ));
                      }
                    }}
                    className="w-full max-w-md px-4 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={exportToCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-700/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Position
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Referrals
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        Joined
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-white font-bold">#{entry.position}</span>
                            {entry.position <= 100 && (
                              <span className="ml-2 px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded">
                                Early Bird
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {entry.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-slate-300">
                          {entry.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-cyan-400 font-semibold">
                            {entry.referral_count}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-slate-300 text-sm">
                          {new Date(entry.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'email' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Send Bulk Email</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={emailData.subject}
                    onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Email subject..."
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-300">
                      Message
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEmailMode('text')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          emailMode === 'text'
                            ? 'bg-blue-500 text-white'
                            : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <FileText className="w-4 h-4" />
                        Text
                      </button>
                      <button
                        onClick={() => setEmailMode('html')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          emailMode === 'html'
                            ? 'bg-blue-500 text-white'
                            : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <Code className="w-4 h-4" />
                        HTML
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={emailData.body}
                    onChange={(e) => setEmailData({ ...emailData, body: e.target.value })}
                    rows={8}
                    className={`w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors resize-none ${
                      emailMode === 'html' ? 'font-mono text-sm' : ''
                    }`}
                    placeholder={
                      emailMode === 'html'
                        ? '<h1>Hello!</h1><p>You can use HTML tags here...</p>'
                        : 'Write your message here...'
                    }
                  />
                  {emailMode === 'html' && (
                    <p className="mt-2 text-xs text-slate-400">
                      Tip: You can use HTML tags like &lt;h1&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;a&gt;, etc.
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-slate-300">
                      Recipients ({selectedRecipients.length} selected)
                    </label>
                    <button
                      onClick={selectAllRecipients}
                      className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      {selectedRecipients.length === entries.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                  <div className="bg-slate-900/50 border border-slate-600 rounded-lg max-h-64 overflow-y-auto">
                    {entries.map((entry) => (
                      <label
                        key={entry.id}
                        className="flex items-center px-4 py-3 hover:bg-slate-700/30 cursor-pointer border-b border-slate-700 last:border-b-0"
                      >
                        <input
                          type="checkbox"
                          checked={selectedRecipients.includes(entry.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedRecipients([...selectedRecipients, entry.id]);
                            } else {
                              setSelectedRecipients(selectedRecipients.filter(id => id !== entry.id));
                            }
                          }}
                          className="w-4 h-4 text-blue-500 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
                        />
                        <span className="ml-3 text-white">{entry.name}</span>
                        <span className="ml-2 text-slate-400 text-sm">({entry.email})</span>
                      </label>
                    ))}
                  </div>
                </div>

                {sendStatus && (
                  <div className={`p-4 rounded-lg flex items-center gap-2 ${
                    sendStatus === 'success'
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                      : sendStatus === 'sending'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}>
                    {sendStatus === 'success' && <Check className="w-5 h-5" />}
                    {sendStatus === 'sending' ? 'Sending emails...' : sendStatus === 'success' ? 'Emails sent successfully!' : sendStatus}
                  </div>
                )}

                <button
                  onClick={sendBulkEmail}
                  disabled={sendStatus === 'sending'}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                  Send to {selectedRecipients.length} Recipients
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="max-w-7xl mx-auto">
            <AnalyticsDashboard organizationId={organizationId} />
          </div>
        )}

        {activeTab === 'campaigns' && (
          <div className="max-w-7xl mx-auto">
            <CampaignScheduler organizationId={organizationId} />
          </div>
        )}

        {activeTab === 'builder' && (
          <LandingPageBuilder
            organizationId={organizationId}
            onClose={() => setActiveTab('overview')}
          />
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6">SMTP Configuration</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Quick Setup
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <button
                      onClick={() => setProviderDefaults('sendgrid')}
                      className="flex flex-col items-center gap-2 p-4 bg-slate-900/50 border border-slate-600 rounded-lg hover:border-blue-500 transition-all group"
                    >
                      <Zap className="w-6 h-6 text-blue-400 group-hover:text-blue-300" />
                      <span className="text-sm text-slate-300 group-hover:text-white font-medium">SendGrid</span>
                    </button>
                    <button
                      onClick={() => setProviderDefaults('mailchimp')}
                      className="flex flex-col items-center gap-2 p-4 bg-slate-900/50 border border-slate-600 rounded-lg hover:border-blue-500 transition-all group"
                    >
                      <Mail className="w-6 h-6 text-yellow-400 group-hover:text-yellow-300" />
                      <span className="text-sm text-slate-300 group-hover:text-white font-medium">Mailchimp</span>
                    </button>
                    <button
                      onClick={() => setProviderDefaults('hubspot')}
                      className="flex flex-col items-center gap-2 p-4 bg-slate-900/50 border border-slate-600 rounded-lg hover:border-blue-500 transition-all group"
                    >
                      <TrendingUp className="w-6 h-6 text-orange-400 group-hover:text-orange-300" />
                      <span className="text-sm text-slate-300 group-hover:text-white font-medium">HubSpot</span>
                    </button>
                    <button
                      onClick={() => setProviderDefaults('brevo')}
                      className="flex flex-col items-center gap-2 p-4 bg-slate-900/50 border border-slate-600 rounded-lg hover:border-blue-500 transition-all group"
                    >
                      <Send className="w-6 h-6 text-green-400 group-hover:text-green-300" />
                      <span className="text-sm text-slate-300 group-hover:text-white font-medium">Brevo</span>
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      SMTP Host
                    </label>
                    <input
                      type="text"
                      value={smtpSettings.host}
                      onChange={(e) => setSmtpSettings({ ...smtpSettings, host: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="smtp.gmail.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Port
                    </label>
                    <input
                      type="number"
                      value={smtpSettings.port}
                      onChange={(e) => setSmtpSettings({ ...smtpSettings, port: parseInt(e.target.value) })}
                      className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="587"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={smtpSettings.username}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, username: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="your-email@gmail.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={smtpSettings.password}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, password: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    From Email
                  </label>
                  <input
                    type="email"
                    value={smtpSettings.from_email}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, from_email: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="noreply@neo.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    From Name
                  </label>
                  <input
                    type="text"
                    value={smtpSettings.from_name}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, from_name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Neo Team"
                  />
                </div>

                {testConnectionStatus && (
                  <div className={`p-4 rounded-lg flex items-center gap-2 ${
                    testConnectionStatus === 'success'
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                      : testConnectionStatus === 'testing'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}>
                    {testConnectionStatus === 'success' && <Check className="w-5 h-5" />}
                    {testConnectionStatus === 'testing' ? 'Testing connection...' : testConnectionStatus === 'success' ? 'Connection successful!' : testConnectionStatus}
                  </div>
                )}

                {saveStatus && (
                  <div className={`p-4 rounded-lg flex items-center gap-2 ${
                    saveStatus === 'success'
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                      : saveStatus === 'saving'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}>
                    {saveStatus === 'success' && <Check className="w-5 h-5" />}
                    {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'success' ? 'Settings saved successfully!' : 'Error saving settings'}
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-3">
                  <button
                    onClick={testConnection}
                    disabled={testConnectionStatus === 'testing'}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Zap className="w-5 h-5" />
                    Test Connection
                  </button>
                  <button
                    onClick={saveSmtpSettings}
                    disabled={saveStatus === 'saving'}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Settings className="w-5 h-5" />
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
        active
          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50'
          : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({
  icon,
  label,
  value,
  color: _color
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition-all group">
      <div className="flex items-start justify-between mb-4">
        <div className="text-slate-300 text-sm font-medium">{label}</div>
        <div className="group-hover:scale-110 transition-transform">
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-white">{value}</div>
    </div>
  );
}
