import { Star, Zap, Users, CheckCircle, Mail, Phone, MapPin } from 'lucide-react';

interface PreviewProps {
  content: Record<string, any>;
}

export function HeroMinimalPreview({ content }: PreviewProps) {
  return (
    <div className="text-center py-16 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl">
      <h2 className="text-5xl font-bold text-slate-900 dark:text-white mb-4">{content.title || 'Untitled'}</h2>
      <p className="text-xl text-slate-600 dark:text-slate-400">{content.subtitle || 'No subtitle'}</p>
    </div>
  );
}

export function FeaturesGridPreview({ content }: PreviewProps) {
  const features = content.features || [];
  const iconMap: Record<string, any> = {
    star: Star,
    zap: Zap,
    users: Users,
    check: CheckCircle,
  };

  return (
    <div>
      {content.heading && (
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">{content.heading}</h3>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {features.map((feature: any, index: number) => {
          const Icon = iconMap[feature.icon] || Star;
          return (
            <div key={index} className="p-5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
              <Icon className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-3" />
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">{feature.title || 'Feature'}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">{feature.description || 'Description'}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StatsPreview({ content }: PreviewProps) {
  const stats = content.stats || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat: any, index: number) => (
        <div key={index} className="text-center p-6 bg-slate-50 dark:bg-slate-900 rounded-lg">
          <div className="text-4xl font-bold text-slate-900 dark:text-white mb-2">{stat.value || '0'}</div>
          <div className="text-sm font-medium text-slate-600 dark:text-slate-400">{stat.label || 'Metric'}</div>
        </div>
      ))}
    </div>
  );
}

export function TestimonialsPreview({ content }: PreviewProps) {
  const testimonials = content.testimonials || [];

  return (
    <div>
      {content.heading && (
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">{content.heading}</h3>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testimonials.map((testimonial: any, index: number) => (
          <div key={index} className="p-6 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-slate-700 dark:text-slate-300 mb-4 italic">"{testimonial.quote || 'No quote'}"</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-300 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-400 font-bold">
                {testimonial.name ? testimonial.name[0].toUpperCase() : '?'}
              </div>
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">{testimonial.name || 'Anonymous'}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">{testimonial.role || 'User'}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PricingPreview({ content }: PreviewProps) {
  const plans = content.plans || [];

  return (
    <div>
      {content.heading && (
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">{content.heading}</h3>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan: any, index: number) => (
          <div
            key={index}
            className={`p-6 rounded-lg border ${
              plan.highlighted
                ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <h4 className={`font-bold text-lg mb-2 ${plan.highlighted ? 'text-white dark:text-slate-900' : 'text-slate-900 dark:text-white'}`}>
              {plan.name || 'Plan'}
            </h4>
            <div className={`text-3xl font-bold mb-4 ${plan.highlighted ? 'text-white dark:text-slate-900' : 'text-slate-900 dark:text-white'}`}>
              {plan.price || '$0'}
              <span className="text-sm font-normal">/month</span>
            </div>
            <ul className="space-y-2">
              {(plan.features || []).map((feature: string, i: number) => (
                <li key={i} className={`text-sm flex items-start gap-2 ${plan.highlighted ? 'text-white/90 dark:text-slate-900/90' : 'text-slate-600 dark:text-slate-400'}`}>
                  <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TimelinePreview({ content }: PreviewProps) {
  const items = content.items || [];

  return (
    <div>
      {content.heading && (
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">{content.heading}</h3>
      )}
      <div className="space-y-4">
        {items.map((item: any, index: number) => (
          <div key={index} className="flex gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-blue-600 dark:bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
              {index + 1}
            </div>
            <div className="flex-1 pb-8 border-l-2 border-slate-200 dark:border-slate-700 pl-6 -ml-6">
              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg">
                <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1">{item.date || 'Date'}</div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-2">{item.title || 'Milestone'}</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">{item.description || 'Description'}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FAQPreview({ content }: PreviewProps) {
  const faqs = content.faqs || [];

  return (
    <div>
      {content.heading && (
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">{content.heading}</h3>
      )}
      <div className="space-y-3 max-w-3xl mx-auto">
        {faqs.map((faq: any, index: number) => (
          <div key={index} className="p-5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-slate-900 dark:text-white mb-2">{faq.question || 'Question?'}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">{faq.answer || 'Answer'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeamPreview({ content }: PreviewProps) {
  const members = content.members || [];

  return (
    <div>
      {content.heading && (
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">{content.heading}</h3>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member: any, index: number) => (
          <div key={index} className="text-center">
            <div className="w-24 h-24 mx-auto mb-4 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-3xl font-bold text-slate-600 dark:text-slate-400">
              {member.name ? member.name[0].toUpperCase() : '?'}
            </div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-1">{member.name || 'Team Member'}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{member.role || 'Role'}</p>
            {member.bio && <p className="text-xs text-slate-500 dark:text-slate-500">{member.bio}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPreview({ content }: PreviewProps) {
  return (
    <div className="max-w-xl mx-auto">
      {content.heading && (
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">{content.heading}</h3>
      )}
      <div className="space-y-4">
        {content.email && (
          <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <Mail className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Email</div>
              <div className="font-medium text-slate-900 dark:text-white">{content.email}</div>
            </div>
          </div>
        )}
        {content.phone && (
          <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <Phone className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Phone</div>
              <div className="font-medium text-slate-900 dark:text-white">{content.phone}</div>
            </div>
          </div>
        )}
        {content.address && (
          <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <MapPin className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Address</div>
              <div className="font-medium text-slate-900 dark:text-white">{content.address}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function LogoCloudPreview({ content }: PreviewProps) {
  const logos = content.logos || [];

  return (
    <div>
      {content.heading && (
        <h3 className="text-center text-sm font-semibold text-slate-600 dark:text-slate-400 mb-6 uppercase tracking-wide">
          {content.heading}
        </h3>
      )}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-8 items-center opacity-60">
        {logos.map((logo: any, index: number) => (
          <div key={index} className="text-center">
            <div className="w-16 h-16 mx-auto bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-400">
              {logo.name || 'LOGO'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
