import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface WaitlistFormProps {
  onClose: () => void;
  onSuccess: (email: string) => void;
  referralCode?: string;
  organizationId: string;
}

export default function WaitlistForm({ onClose, onSuccess, referralCode, organizationId }: WaitlistFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (referralCode) {
      setError(`You were referred! Join now to help your friend move up the list.`);
    }
  }, [referralCode]);

  const generateReferralCode = async () => {
    const { data, error } = await supabase.rpc('generate_referral_code');
    if (error) throw error;
    return data;
  };

  const validateEmail = (email: string): boolean => {
    // Updated regex to properly support all valid email formats including country code TLDs (.ru, .uk, .de, etc.)
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    const disposableDomains = ['tempmail.com', 'guerrillamail.com', '10minutemail.com', 'mailinator.com', 'throwaway.email'];

    if (!emailRegex.test(email)) {
      return false;
    }

    const domain = email.split('@')[1]?.toLowerCase();
    if (disposableDomains.includes(domain)) {
      throw new Error('Disposable email addresses are not allowed');
    }

    return true;
  };

  const checkDuplicateEmail = async (email: string): Promise<boolean> => {
    const normalizedEmail = email.toLowerCase().trim();
    const emailVariations = [
      normalizedEmail,
      normalizedEmail.replace(/\./g, ''),
      normalizedEmail.replace(/\+.*@/, '@')
    ];

    const { data } = await supabase
      .from('waitlist_entries')
      .select('email')
      .in('email', emailVariations);

    return (data && data.length > 0) || false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!validateEmail(email)) {
        throw new Error('Please enter a valid email address');
      }

      const isDuplicate = await checkDuplicateEmail(email);
      if (isDuplicate) {
        throw new Error('This email or a similar variation is already registered');
      }

      const userReferralCode = await generateReferralCode();

      const { data: existingEntries } = await supabase
        .from('waitlist_entries')
        .select('position')
        .order('position', { ascending: false })
        .limit(1);

      const nextPosition = existingEntries && existingEntries.length > 0
        ? existingEntries[0].position + 1
        : 1;

      const { error: insertError } = await supabase
        .from('waitlist_entries')
        .insert({
          name,
          email: email.toLowerCase().trim(),
          referral_code: userReferralCode,
          referred_by: referralCode || null,
          position: nextPosition,
          organization_id: organizationId,
        });

      if (insertError) {
        if (insertError.code === '23505') {
          throw new Error('Email already registered in waitlist');
        }
        throw insertError;
      }

      await supabase
        .from('analytics_events')
        .insert({
          event_type: 'signup',
          organization_id: organizationId,
          utm_source: new URLSearchParams(window.location.search).get('utm_source'),
          utm_medium: new URLSearchParams(window.location.search).get('utm_medium'),
          utm_campaign: new URLSearchParams(window.location.search).get('utm_campaign'),
          device: /mobile/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
          browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : navigator.userAgent.includes('Firefox') ? 'Firefox' : 'Other',
          referrer: document.referrer || 'direct',
        });

      onSuccess(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join waitlist. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 sm:p-8 relative border border-slate-200 dark:border-slate-700 shadow-2xl animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">Join the Waitlist</h2>
        <p className="text-slate-600 dark:text-slate-300 mb-6">
          Be among the first to access Neo Whitelist when we launch
        </p>

        {referralCode && (
          <div className="glass-effect border-blue-500/50 dark:border-blue-400/50 rounded-xl p-4 mb-6">
            <p className="text-blue-600 dark:text-blue-300 text-sm font-medium">
              You were invited! Your friend will move up when you join.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="input-field"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
              placeholder="john@example.com"
            />
          </div>

          {error && (
            <div className={`rounded-xl p-4 text-sm font-medium ${
              referralCode && error.includes('referred')
                ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/50'
                : 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/50'
            }`}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? 'Joining...' : 'Join Waitlist'}
          </button>
        </form>

        <p className="text-slate-500 dark:text-slate-400 text-xs text-center mt-6">
          We'll notify you when we launch. No spam, ever.
        </p>
      </div>
    </div>
  );
}
