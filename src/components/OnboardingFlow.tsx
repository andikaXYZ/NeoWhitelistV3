import { useState } from 'react';
import { Rocket, Check, ArrowRight } from 'lucide-react';
import { organizationService } from '../lib/organizations';

interface OnboardingFlowProps {
  userId: string;
  userEmail: string;
  onComplete: (orgId: string) => void;
}

export default function OnboardingFlow({ userId, userEmail: _userEmail, onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState('');
  const [orgSlug, setOrgSlug] = useState('');
  const [tagline, setTagline] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);

  const handleNameChange = (name: string) => {
    setOrgName(name);
    const slug = organizationService.generateSlug(name);
    setOrgSlug(slug);
    checkSlugAvailability(slug);
  };

  const checkSlugAvailability = async (slug: string) => {
    if (!slug) {
      setSlugAvailable(null);
      return;
    }

    try {
      console.log('[Onboarding] Checking slug availability:', slug);
      const available = await organizationService.checkSlugAvailability(slug);
      console.log('[Onboarding] Slug available:', available);
      setSlugAvailable(available);
    } catch (err) {
      console.error('Error checking slug:', err);
      // Default to available on error to not block user
      setSlugAvailable(true);
    }
  };

  const handleSlugChange = (slug: string) => {
    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setOrgSlug(cleanSlug);
    checkSlugAvailability(cleanSlug);
  };

  const handleSubmit = async () => {
    if (!orgName || !orgSlug || !slugAvailable) return;

    setLoading(true);
    setError('');

    try {
      const org = await organizationService.createOrganization(orgName, orgSlug, userId);

      if (tagline) {
        await organizationService.updateOrganization(org.id, { tagline });
      }

      onComplete(org.id);
    } catch (err: any) {
      setError(err.message || 'Failed to create organization. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Rocket className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Welcome to Neo Waitlist</h1>
          <p className="text-slate-400">Let's set up your waitlist in 2 minutes</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-8">
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                {step > 1 ? <Check className="w-5 h-5" /> : '1'}
              </div>
              <div className={`w-16 h-1 ${step >= 2 ? 'bg-blue-500' : 'bg-slate-800'}`} />
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                2
              </div>
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">Create Your Organization</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={orgName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Acme Inc"
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      URL Slug
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-sm">waitlist.app/</span>
                      <input
                        type="text"
                        value={orgSlug}
                        onChange={(e) => handleSlugChange(e.target.value)}
                        placeholder="acme"
                        className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    {orgSlug && slugAvailable !== null && (
                      <p className={`text-sm mt-2 ${slugAvailable ? 'text-green-400' : 'text-red-400'}`}>
                        {slugAvailable ? '✓ Available' : '✗ Already taken'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!orgName || !orgSlug || !slugAvailable}
                className="w-full py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                title={!slugAvailable ? 'Waiting for slug availability check or slug already taken' : ''}
              >
                Continue
                <ArrowRight className="w-5 h-5" />
              </button>

              {!slugAvailable && orgSlug && (
                <p className="text-sm text-yellow-400 mt-2 text-center">
                  {slugAvailable === null ? '⏳ Checking availability...' : 'Slug already taken - try a different name'}
                </p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Customize Your Landing Page</h2>
                <p className="text-slate-400 mb-6">You can change these later in settings</p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Headline
                    </label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="Build Hype Before You Launch"
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="p-4 bg-slate-800/50 border border-slate-700 rounded-lg">
                    <p className="text-sm text-slate-400 mb-2">Your waitlist URL:</p>
                    <p className="text-blue-400 font-mono">
                      {window.location.origin}/{orgSlug}
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? 'Creating...' : 'Create Waitlist'}
                  {!loading && <Check className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
