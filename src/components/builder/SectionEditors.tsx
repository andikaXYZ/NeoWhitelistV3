// Editor components for landing page sections

interface Feature {
  icon?: string;
  title?: string;
  description?: string;
}

interface Testimonial {
  name?: string;
  role?: string;
  content?: string;
  quote?: string;
  avatar?: string;
}

interface FAQ {
  question?: string;
  answer?: string;
}

interface EditorProps {
  content: Record<string, any>;
  updateField: (field: string, value: any) => void;
  handleBlur: () => void;
  fileInputRef?: React.RefObject<HTMLInputElement>;
  onImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function HeroMinimalEditor({ content, updateField, handleBlur }: EditorProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Title</label>
        <input
          type="text"
          value={content.title || ''}
          onChange={(e) => updateField('title', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-3 text-2xl font-bold bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Enter title..."
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Subtitle</label>
        <input
          type="text"
          value={content.subtitle || ''}
          onChange={(e) => updateField('subtitle', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Enter subtitle..."
        />
      </div>
    </div>
  );
}

export function FeaturesGridEditor({ content, updateField, handleBlur }: EditorProps) {
  const features = (content.features as Feature[]) || [];

  const updateFeature = (index: number, field: string, value: string) => {
    const newFeatures = [...features];
    newFeatures[index] = { ...newFeatures[index], [field]: value };
    updateField('features', newFeatures);
  };

  const addFeature = () => {
    updateField('features', [...features, { icon: 'star', title: '', description: '' }]);
  };

  const removeFeature = (index: number) => {
    updateField('features', features.filter((_: Feature, i: number) => i !== index));
    handleBlur();
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Heading</label>
        <input
          type="text"
          value={content.heading || ''}
          onChange={(e) => updateField('heading', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-lg font-bold bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Section heading..."
        />
      </div>
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Features</label>
        {features.map((feature: Feature, index: number) => (
          <div key={index} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">Feature {index + 1}</span>
              <button
                onClick={() => removeFeature(index)}
                className="text-xs text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>
            <input
              type="text"
              value={feature.title || ''}
              onChange={(e) => updateFeature(index, 'title', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              placeholder="Feature title"
            />
            <input
              type="text"
              value={feature.description || ''}
              onChange={(e) => updateFeature(index, 'description', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              placeholder="Feature description"
            />
          </div>
        ))}
        <button
          onClick={addFeature}
          className="w-full py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
        >
          + Add Feature
        </button>
      </div>
    </div>
  );
}

export function StatsEditor({ content, updateField, handleBlur }: EditorProps) {
  const stats = content.stats || [];

  const updateStat = (index: number, field: string, value: string) => {
    const newStats = [...stats];
    newStats[index] = { ...newStats[index], [field]: value };
    updateField('stats', newStats);
  };

  const addStat = () => {
    updateField('stats', [...stats, { value: '', label: '' }]);
  };

  const removeStat = (index: number) => {
    updateField('stats', stats.filter((_: any, i: number) => i !== index));
    handleBlur();
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Stats</label>
      {stats.map((stat: any, index: number) => (
        <div key={index} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500">Stat {index + 1}</span>
            <button
              onClick={() => removeStat(index)}
              className="text-xs text-red-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>
          <input
            type="text"
            value={stat.value || ''}
            onChange={(e) => updateStat(index, 'value', e.target.value)}
            onBlur={handleBlur}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            placeholder="Value (e.g., 10K+)"
          />
          <input
            type="text"
            value={stat.label || ''}
            onChange={(e) => updateStat(index, 'label', e.target.value)}
            onBlur={handleBlur}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            placeholder="Label (e.g., Active Users)"
          />
        </div>
      ))}
      <button
        onClick={addStat}
        className="w-full py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
      >
        + Add Stat
      </button>
    </div>
  );
}

export function TestimonialsEditor({ content, updateField, handleBlur }: EditorProps) {
  const testimonials = (content.testimonials as Testimonial[]) || [];

  const updateTestimonial = (index: number, field: string, value: string) => {
    const newTestimonials = [...testimonials];
    newTestimonials[index] = { ...newTestimonials[index], [field]: value };
    updateField('testimonials', newTestimonials);
  };

  const addTestimonial = () => {
    updateField('testimonials', [...testimonials, { name: '', role: '', quote: '', avatar: '' }]);
  };

  const removeTestimonial = (index: number) => {
    updateField('testimonials', testimonials.filter((_: Testimonial, i: number) => i !== index));
    handleBlur();
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Heading</label>
        <input
          type="text"
          value={content.heading || ''}
          onChange={(e) => updateField('heading', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-lg font-bold bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Section heading..."
        />
      </div>
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Testimonials</label>
        {testimonials.map((testimonial: Testimonial, index: number) => (
          <div key={index} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">Testimonial {index + 1}</span>
              <button
                onClick={() => removeTestimonial(index)}
                className="text-xs text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>
            <input
              type="text"
              value={testimonial.name || ''}
              onChange={(e) => updateTestimonial(index, 'name', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              placeholder="Name"
            />
            <input
              type="text"
              value={testimonial.role || ''}
              onChange={(e) => updateTestimonial(index, 'role', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              placeholder="Role"
            />
            <textarea
              value={testimonial.quote || ''}
              onChange={(e) => updateTestimonial(index, 'quote', e.target.value)}
              onBlur={handleBlur}
              rows={2}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none resize-none"
              placeholder="Quote"
            />
          </div>
        ))}
        <button
          onClick={addTestimonial}
          className="w-full py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
        >
          + Add Testimonial
        </button>
      </div>
    </div>
  );
}

export function ContactEditor({ content, updateField, handleBlur }: EditorProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Heading</label>
        <input
          type="text"
          value={content.heading || ''}
          onChange={(e) => updateField('heading', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-lg font-bold bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Get In Touch"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Email</label>
        <input
          type="email"
          value={content.email || ''}
          onChange={(e) => updateField('email', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="hello@company.com"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Phone</label>
        <input
          type="tel"
          value={content.phone || ''}
          onChange={(e) => updateField('phone', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="+1 (555) 123-4567"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Address</label>
        <input
          type="text"
          value={content.address || ''}
          onChange={(e) => updateField('address', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="123 Business St, City, Country"
        />
      </div>
    </div>
  );
}

export function FAQEditor({ content, updateField, handleBlur }: EditorProps) {
  const faqs = (content.faqs as FAQ[]) || [];

  const updateFAQ = (index: number, field: string, value: string) => {
    const newFAQs = [...faqs];
    newFAQs[index] = { ...newFAQs[index], [field]: value };
    updateField('faqs', newFAQs);
  };

  const addFAQ = () => {
    updateField('faqs', [...faqs, { question: '', answer: '' }]);
  };

  const removeFAQ = (index: number) => {
    updateField('faqs', faqs.filter((_: FAQ, i: number) => i !== index));
    handleBlur();
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Heading</label>
        <input
          type="text"
          value={content.heading || ''}
          onChange={(e) => updateField('heading', e.target.value)}
          onBlur={handleBlur}
          className="w-full px-4 py-2 text-lg font-bold bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Frequently Asked Questions"
        />
      </div>
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Questions & Answers</label>
        {faqs.map((faq: FAQ, index: number) => (
          <div key={index} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">FAQ {index + 1}</span>
              <button
                onClick={() => removeFAQ(index)}
                className="text-xs text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>
            <input
              type="text"
              value={faq.question || ''}
              onChange={(e) => updateFAQ(index, 'question', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              placeholder="Question"
            />
            <textarea
              value={faq.answer || ''}
              onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
              onBlur={handleBlur}
              rows={2}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none resize-none"
              placeholder="Answer"
            />
          </div>
        ))}
        <button
          onClick={addFAQ}
          className="w-full py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
        >
          + Add FAQ
        </button>
      </div>
    </div>
  );
}
