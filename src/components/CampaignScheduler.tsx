import { useState, useEffect } from 'react';
import { Calendar, Clock, Send, Edit, Trash2, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Campaign {
  id: string;
  name: string;
  subject: string;
  body: string;
  scheduled_at: string | null;
  status: string;
  recipient_count: number;
  sent_count: number;
  created_at: string;
}

interface Template {
  id: string;
  name: string;
  subject: string;
  body: string;
  type: string;
}

interface CampaignSchedulerProps {
  organizationId: string;
}

export default function CampaignScheduler({ organizationId }: CampaignSchedulerProps) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    subject: '',
    body: '',
    scheduled_at: '',
    template_id: '',
  });

  useEffect(() => {
    if (organizationId) {
      loadData();
    }
  }, [organizationId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: campaignsData } = await supabase
        .from('email_campaigns')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false});

      const { data: templatesData } = await supabase
        .from('email_templates')
        .select('*')
        .order('name', { ascending: true });

      if (campaignsData) setCampaigns(campaignsData);
      if (templatesData) setTemplates(templatesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createCampaign = async () => {
    try {
      const { error } = await supabase
        .from('email_campaigns')
        .insert({
          name: newCampaign.name,
          subject: newCampaign.subject,
          body: newCampaign.body,
          scheduled_at: newCampaign.scheduled_at || null,
          template_id: newCampaign.template_id || null,
          status: newCampaign.scheduled_at ? 'scheduled' : 'draft',
          organization_id: organizationId,
        });

      if (error) throw error;
      await loadData();
      setShowCreateForm(false);
      setNewCampaign({ name: '', subject: '', body: '', scheduled_at: '', template_id: '' });
    } catch (error) {
      console.error('Error creating campaign:', error);
    }
  };

  const deleteCampaign = async (id: string) => {
    if (!confirm('Delete this campaign?')) return;

    try {
      const { error } = await supabase
        .from('email_campaigns')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error deleting campaign:', error);
    }
  };

  const loadTemplate = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setNewCampaign({
        ...newCampaign,
        subject: template.subject,
        body: template.body,
        template_id: templateId,
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
      scheduled: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      sending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      sent: 'bg-green-500/20 text-green-300 border-green-500/30',
      failed: 'bg-red-500/20 text-red-300 border-red-500/30',
    };
    return colors[status] || colors.draft;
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Email Campaigns</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Campaign
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">Create New Campaign</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Campaign Name
              </label>
              <input
                type="text"
                value={newCampaign.name}
                onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                placeholder="Summer Launch Announcement"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Select Template (Optional)
              </label>
              <select
                value={newCampaign.template_id}
                onChange={(e) => loadTemplate(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">No template</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name} ({template.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Subject Line
              </label>
              <input
                type="text"
                value={newCampaign.subject}
                onChange={(e) => setNewCampaign({ ...newCampaign, subject: e.target.value })}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                placeholder="Your exclusive invite is here!"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Body
              </label>
              <textarea
                value={newCampaign.body}
                onChange={(e) => setNewCampaign({ ...newCampaign, body: e.target.value })}
                rows={6}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 resize-none font-mono text-sm"
                placeholder="<h1>Hello!</h1><p>Your email content here...</p>"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Schedule (Optional)
              </label>
              <input
                type="datetime-local"
                value={newCampaign.scheduled_at}
                onChange={(e) => setNewCampaign({ ...newCampaign, scheduled_at: e.target.value })}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Leave empty to save as draft
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={createCampaign}
                disabled={!newCampaign.name || !newCampaign.subject || !newCampaign.body}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Campaign
              </button>
              <button
                onClick={() => setShowCreateForm(false)}
                className="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {campaigns.map((campaign) => (
          <div
            key={campaign.id}
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 hover:border-slate-600 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-bold text-white">{campaign.name}</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => deleteCampaign(campaign.id)}
                  className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border mb-3 ${getStatusColor(campaign.status)}`}>
              <div className="w-2 h-2 rounded-full bg-current" />
              {campaign.status}
            </div>

            <p className="text-slate-300 text-sm mb-3 line-clamp-2">
              {campaign.subject}
            </p>

            <div className="space-y-2 text-sm">
              {campaign.scheduled_at && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(campaign.scheduled_at).toLocaleString()}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-400">
                <Send className="w-4 h-4" />
                <span>{campaign.sent_count} / {campaign.recipient_count || 0} sent</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {campaigns.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No campaigns yet. Create your first campaign to get started!</p>
        </div>
      )}
    </div>
  );
}
