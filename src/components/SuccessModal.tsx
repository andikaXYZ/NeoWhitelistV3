import { useState } from 'react';
import { Check, Mail, Loader2 } from 'lucide-react';

interface SuccessModalProps {
  onViewDashboard: () => void;
  userEmail?: string;
  onClose?: () => void;
}

export default function SuccessModal({ onViewDashboard, userEmail, onClose: _onClose }: SuccessModalProps) {
  const [loading, setLoading] = useState(false);

  const handleViewDashboard = async () => {
    setLoading(true);
    await onViewDashboard();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-2xl max-w-md w-full p-8 text-center border border-slate-700">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8 text-green-400" />
        </div>

        <h2 className="text-3xl font-bold text-white mb-4">You're on the list!</h2>

        {userEmail && (
          <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3 text-blue-300">
              <Mail className="w-5 h-5" />
              <p className="text-sm">{userEmail}</p>
            </div>
          </div>
        )}

        <p className="text-slate-300 mb-8">
          We've saved your spot! Your dashboard is being prepared where you can see your position and share your referral link to move up.
        </p>

        <button
          onClick={handleViewDashboard}
          disabled={loading}
          className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Loading Dashboard...
            </>
          ) : (
            'View Dashboard'
          )}
        </button>

        {loading && (
          <p className="text-slate-400 text-sm mt-4">
            Syncing your data, please wait...
          </p>
        )}
      </div>
    </div>
  );
}
