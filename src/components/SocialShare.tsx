import { Facebook, Twitter, MessageCircle, Share2, Send, Linkedin } from 'lucide-react';

interface SocialShareProps {
  referralLink: string;
  userName: string;
}

export default function SocialShare({ referralLink, userName: _userName }: SocialShareProps) {
  const shareText = `Join me on Neo Whitelist! Sign up with my link and we both move up the list 🚀`;

  const handleShare = (platform: string) => {
    const encodedText = encodeURIComponent(shareText);
    const encodedUrl = encodeURIComponent(referralLink);

    const urls: { [key: string]: string } = {
      twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Neo Whitelist',
          text: shareText,
          url: referralLink,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
      <h3 className="text-2xl font-bold text-white mb-4">Share on Social Media</h3>
      <p className="text-slate-300 mb-6">
        Spread the word and climb faster! Share your referral link on social media.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          onClick={() => handleShare('twitter')}
          className="flex flex-col items-center gap-3 p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors group"
        >
          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Twitter className="w-6 h-6 text-white" fill="currentColor" />
          </div>
          <span className="text-slate-300 text-sm font-medium">Twitter</span>
        </button>

        <button
          onClick={() => handleShare('facebook')}
          className="flex flex-col items-center gap-3 p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors group"
        >
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Facebook className="w-6 h-6 text-white" fill="currentColor" />
          </div>
          <span className="text-slate-300 text-sm font-medium">Facebook</span>
        </button>

        <button
          onClick={() => handleShare('whatsapp')}
          className="flex flex-col items-center gap-3 p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors group"
        >
          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <MessageCircle className="w-6 h-6 text-white" fill="currentColor" />
          </div>
          <span className="text-slate-300 text-sm font-medium">WhatsApp</span>
        </button>

        <button
          onClick={() => handleShare('telegram')}
          className="flex flex-col items-center gap-3 p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors group"
        >
          <div className="w-12 h-12 bg-blue-400 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Send className="w-6 h-6 text-white" />
          </div>
          <span className="text-slate-300 text-sm font-medium">Telegram</span>
        </button>

        <button
          onClick={() => handleShare('linkedin')}
          className="flex flex-col items-center gap-3 p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors group"
        >
          <div className="w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Linkedin className="w-6 h-6 text-white" fill="currentColor" />
          </div>
          <span className="text-slate-300 text-sm font-medium">LinkedIn</span>
        </button>

        <button
          onClick={handleNativeShare}
          className="flex flex-col items-center gap-3 p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors group"
        >
          <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Share2 className="w-6 h-6 text-white" />
          </div>
          <span className="text-slate-300 text-sm font-medium">More</span>
        </button>
      </div>
    </div>
  );
}
