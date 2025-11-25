import { useState, useEffect, useRef } from 'react';
import {
  Plus, Eye, Trash2, GripVertical, Image as ImageIcon,
  Type, Video, MessageSquare, Grid, Layout, Sparkles, Upload,
  Award, TrendingUp, BarChart3, Package, Mail, Users
} from 'lucide-react';
import { landingPageService, LandingPageSection } from '../lib/landingPageBuilder';
import {
  HeroMinimalEditor,
  FeaturesGridEditor,
  StatsEditor,
  TestimonialsEditor,
  ContactEditor,
  FAQEditor,
} from './builder/SectionEditors';
import {
  HeroMinimalPreview,
  FeaturesGridPreview,
  StatsPreview,
  TestimonialsPreview,
  ContactPreview,
  FAQPreview,
  PricingPreview,
  TimelinePreview,
  TeamPreview,
  LogoCloudPreview,
} from './builder/SectionPreviews';

interface LandingPageBuilderProps {
  organizationId: string;
  onClose: () => void;
}

interface SectionType {
  type: string;
  label: string;
  icon: any;
  defaultContent: Record<string, any>;
}

const SECTION_TYPES: SectionType[] = [
  {
    type: 'hero',
    label: 'Hero Section',
    icon: Layout,
    defaultContent: {
      title: 'Welcome to Our Product',
      subtitle: 'Join the waitlist for early access',
      backgroundImage: '',
      ctaText: 'Join Waitlist',
    },
  },
  {
    type: 'hero-minimal',
    label: 'Minimal Hero',
    icon: Layout,
    defaultContent: {
      title: 'Simple. Powerful. Effective.',
      subtitle: 'The easiest way to launch your product',
    },
  },
  {
    type: 'features-grid',
    label: 'Features Grid',
    icon: Grid,
    defaultContent: {
      heading: 'Why Choose Us',
      features: [
        { icon: 'zap', title: 'Lightning Fast', description: 'Optimized for speed and performance' },
        { icon: 'star', title: 'Best Quality', description: 'Premium quality you can trust' },
        { icon: 'users', title: 'Team Collaboration', description: 'Work together seamlessly' },
      ],
    },
  },
  {
    type: 'stats',
    label: 'Stats Counter',
    icon: BarChart3,
    defaultContent: {
      stats: [
        { value: '10K+', label: 'Active Users' },
        { value: '99%', label: 'Satisfaction' },
        { value: '24/7', label: 'Support' },
      ],
    },
  },
  {
    type: 'testimonials',
    label: 'Testimonials',
    icon: MessageSquare,
    defaultContent: {
      heading: 'What Our Customers Say',
      testimonials: [
        { name: 'Sarah Johnson', role: 'CEO at TechCorp', quote: 'This product changed how we work!', avatar: '' },
        { name: 'Mike Chen', role: 'Founder', quote: 'Simply amazing. Highly recommended!', avatar: '' },
      ],
    },
  },
  {
    type: 'pricing',
    label: 'Pricing Table',
    icon: Package,
    defaultContent: {
      heading: 'Simple Pricing',
      plans: [
        { name: 'Starter', price: '$9', features: ['5 Projects', 'Basic Support', '10GB Storage'], highlighted: false },
        { name: 'Pro', price: '$29', features: ['Unlimited Projects', 'Priority Support', '100GB Storage', 'Advanced Analytics'], highlighted: true },
        { name: 'Enterprise', price: '$99', features: ['Everything in Pro', 'Dedicated Support', 'Unlimited Storage', 'Custom Integration'], highlighted: false },
      ],
    },
  },
  {
    type: 'timeline',
    label: 'Timeline/Roadmap',
    icon: TrendingUp,
    defaultContent: {
      heading: 'Our Journey',
      items: [
        { title: 'Phase 1', date: 'Q1 2025', description: 'Launch beta version' },
        { title: 'Phase 2', date: 'Q2 2025', description: 'Add premium features' },
        { title: 'Phase 3', date: 'Q3 2025', description: 'Global expansion' },
      ],
    },
  },
  {
    type: 'faq',
    label: 'FAQ Section',
    icon: MessageSquare,
    defaultContent: {
      heading: 'Frequently Asked Questions',
      faqs: [
        { question: 'How does it work?', answer: 'Simple and straightforward. Sign up and start immediately.' },
        { question: 'What about pricing?', answer: 'We offer flexible plans to suit your needs.' },
        { question: 'Is there support?', answer: 'Yes! 24/7 customer support is available.' },
      ],
    },
  },
  {
    type: 'team',
    label: 'Team Section',
    icon: Users,
    defaultContent: {
      heading: 'Meet Our Team',
      members: [
        { name: 'Alex Smith', role: 'CEO & Founder', photo: '', bio: 'Passionate about innovation' },
        { name: 'Jamie Lee', role: 'CTO', photo: '', bio: 'Tech enthusiast and problem solver' },
      ],
    },
  },
  {
    type: 'contact',
    label: 'Contact Info',
    icon: Mail,
    defaultContent: {
      heading: 'Get In Touch',
      email: 'hello@company.com',
      phone: '+1 (555) 123-4567',
      address: '123 Business St, City, Country',
    },
  },
  {
    type: 'text',
    label: 'Text Block',
    icon: Type,
    defaultContent: {
      heading: 'About Our Product',
      content: 'Enter your content here...',
      alignment: 'left',
    },
  },
  {
    type: 'image',
    label: 'Image',
    icon: ImageIcon,
    defaultContent: {
      url: 'https://images.pexels.com/photos/1779487/pexels-photo-1779487.jpeg?auto=compress&cs=tinysrgb&w=1200',
      alt: 'Product screenshot',
      caption: '',
    },
  },
  {
    type: 'logo-cloud',
    label: 'Logo Cloud',
    icon: Award,
    defaultContent: {
      heading: 'Trusted By',
      logos: [
        { name: 'Company 1', url: '' },
        { name: 'Company 2', url: '' },
        { name: 'Company 3', url: '' },
      ],
    },
  },
  {
    type: 'video',
    label: 'Video',
    icon: Video,
    defaultContent: {
      url: '',
      title: 'Product Demo',
      thumbnail: '',
    },
  },
  {
    type: 'cta',
    label: 'Call to Action',
    icon: Sparkles,
    defaultContent: {
      title: 'Ready to get started?',
      description: 'Join thousands of users already on the waitlist',
      buttonText: 'Sign Up Now',
    },
  },
];

export default function LandingPageBuilder({ organizationId, onClose }: LandingPageBuilderProps) {
  const [sections, setSections] = useState<LandingPageSection[]>([]);
  const [templateId, setTemplateId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  useEffect(() => {
    loadTemplate();
  }, [organizationId]);

  const loadTemplate = async () => {
    try {
      const template = await landingPageService.getOrCreateTemplate(organizationId);
      setTemplateId(template.id);
      const sections = await landingPageService.getTemplateSections(template.id);
      setSections(sections);
    } catch (error) {
      console.error('Error loading template:', error);
    } finally {
      setLoading(false);
    }
  };

  const addSection = async (sectionType: SectionType) => {
    try {
      const newOrder = sections.length;
      const newSection = await landingPageService.createSection(
        templateId,
        sectionType.type,
        sectionType.defaultContent,
        newOrder
      );
      setSections([...sections, newSection]);
      setShowAddMenu(false);
    } catch (error) {
      console.error('Error adding section:', error);
    }
  };

  const updateSection = async (sectionId: string, content: Record<string, any>) => {
    try {
      await landingPageService.updateSection(sectionId, { content });
      setSections(sections.map(s => s.id === sectionId ? { ...s, content } : s));
    } catch (error) {
      console.error('Error updating section:', error);
    }
  };

  const deleteSection = async (sectionId: string) => {
    try {
      await landingPageService.deleteSection(sectionId);
      setSections(sections.filter(s => s.id !== sectionId));
    } catch (error) {
      console.error('Error deleting section:', error);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newSections = [...sections];
    const draggedSection = newSections[draggedIndex];
    newSections.splice(draggedIndex, 1);
    newSections.splice(index, 0, draggedSection);

    setSections(newSections);
    setDraggedIndex(index);
  };

  const handleDragEnd = async () => {
    if (draggedIndex !== null) {
      await landingPageService.reorderSections(
        sections.map((s, i) => ({ id: s.id, order: i }))
      );
    }
    setDraggedIndex(null);
  };

  const toggleVisibility = async (sectionId: string, isVisible: boolean) => {
    try {
      await landingPageService.updateSection(sectionId, { is_visible: !isVisible });
      setSections(sections.map(s => s.id === sectionId ? { ...s, is_visible: !isVisible } : s));
    } catch (error) {
      console.error('Error toggling visibility:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Landing Page Builder</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-0.5">Drag to reorder, click to edit inline</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 font-medium text-sm transition-all"
          >
            Close
          </button>
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 font-medium flex items-center gap-2 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Section
          </button>

          {showAddMenu && (
            <div className="mt-4 bg-white dark:bg-slate-800 rounded-xl shadow-lg p-5 border border-slate-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Choose a section type</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-96 overflow-y-auto">
                {SECTION_TYPES.map((type) => (
                  <button
                    key={type.type}
                    onClick={() => addSection(type)}
                    className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-all flex flex-col items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 group"
                  >
                    <type.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-medium text-center leading-tight">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {sections.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700">
              <Layout className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">No sections yet</p>
              <p className="text-slate-500 dark:text-slate-500 text-sm">Click "Add Section" to get started</p>
            </div>
          ) : (
            sections.map((section, index) => (
              <DraggableSectionCard
                key={section.id}
                section={section}
                index={index}
                onUpdate={(content) => updateSection(section.id, content)}
                onDelete={() => deleteSection(section.id)}
                onToggleVisibility={() => toggleVisibility(section.id, section.is_visible)}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
                isDragging={draggedIndex === index}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface DraggableSectionCardProps {
  section: LandingPageSection;
  index: number;
  onUpdate: (content: Record<string, any>) => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
  onDragStart: (index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  isDragging: boolean;
}

function DraggableSectionCard({
  section,
  index,
  onUpdate,
  onDelete,
  onToggleVisibility,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragging,
}: DraggableSectionCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(section.content);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sectionType = SECTION_TYPES.find(t => t.type === section.section_type);
  const Icon = sectionType?.icon || Layout;

  const handleSave = () => {
    onUpdate(content);
    setIsEditing(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newContent = { ...content, url: reader.result as string };
        setContent(newContent);
        onUpdate(newContent);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnd={onDragEnd}
      className={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-all ${
        isDragging ? 'opacity-50 scale-95' : 'hover:shadow-md'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <button className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <GripVertical className="w-5 h-5" />
          </button>
          <Icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          <span className="font-semibold text-slate-900 dark:text-white text-sm">
            {sectionType?.label || section.section_type}
          </span>
          {!section.is_visible && (
            <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-xs rounded font-medium">Hidden</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleVisibility}
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
            title={section.is_visible ? "Hide section" : "Show section"}
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-3 py-1.5 rounded transition-colors text-xs font-medium ${
              isEditing
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100'
            }`}
          >
            {isEditing ? 'Done' : 'Edit'}
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded transition-colors"
            title="Delete section"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {isEditing ? (
          <InlineEditor
            sectionType={section.section_type}
            content={content}
            onChange={setContent}
            onSave={handleSave}
            fileInputRef={fileInputRef}
            onImageUpload={handleImageUpload}
          />
        ) : (
          <LivePreview sectionType={section.section_type} content={section.content} />
        )}
      </div>
    </div>
  );
}

interface InlineEditorProps {
  sectionType: string;
  content: Record<string, any>;
  onChange: (content: Record<string, any>) => void;
  onSave: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function InlineEditor({ sectionType, content, onChange, onSave, fileInputRef, onImageUpload }: InlineEditorProps) {
  const updateField = (field: string, value: any) => {
    onChange({ ...content, [field]: value });
  };

  const handleBlur = () => {
    onSave();
  };

  switch (sectionType) {
    case 'hero':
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
            <textarea
              value={content.subtitle || ''}
              onChange={(e) => updateField('subtitle', e.target.value)}
              onBlur={handleBlur}
              rows={3}
              className="w-full px-4 py-3 bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors resize-none"
              placeholder="Enter subtitle..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Background Image URL</label>
            <input
              type="url"
              value={content.backgroundImage || ''}
              onChange={(e) => updateField('backgroundImage', e.target.value)}
              onBlur={handleBlur}
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">CTA Button Text</label>
            <input
              type="text"
              value={content.ctaText || ''}
              onChange={(e) => updateField('ctaText', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Join Waitlist"
            />
          </div>
        </div>
      );

    case 'text':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Heading</label>
            <input
              type="text"
              value={content.heading || ''}
              onChange={(e) => updateField('heading', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-4 py-3 text-xl font-bold bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Enter heading..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Content</label>
            <textarea
              value={content.content || ''}
              onChange={(e) => updateField('content', e.target.value)}
              onBlur={handleBlur}
              rows={6}
              className="w-full px-4 py-3 bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors resize-none"
              placeholder="Enter your content here..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Alignment</label>
            <div className="flex gap-2">
              {['left', 'center', 'right'].map((align) => (
                <button
                  key={align}
                  onClick={() => { updateField('alignment', align); onSave(); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    content.alignment === align
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {align.charAt(0).toUpperCase() + align.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      );

    case 'image':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Image</label>
            {content.url && (
              <div className="relative mb-3 group">
                <img src={content.url} alt={content.alt || ''} className="w-full h-64 object-cover rounded-lg" />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg"
                >
                  <div className="text-white flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    <span className="font-medium">Change Image</span>
                  </div>
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onImageUpload}
              className="hidden"
            />
            {!content.url && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg hover:border-slate-400 dark:hover:border-slate-500 transition-colors flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400"
              >
                <Upload className="w-8 h-8" />
                <span className="font-medium">Click to upload image</span>
              </button>
            )}
            <input
              type="url"
              value={content.url || ''}
              onChange={(e) => updateField('url', e.target.value)}
              onBlur={handleBlur}
              placeholder="Or paste image URL"
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors mt-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Alt Text</label>
            <input
              type="text"
              value={content.alt || ''}
              onChange={(e) => updateField('alt', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Describe the image"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Caption</label>
            <input
              type="text"
              value={content.caption || ''}
              onChange={(e) => updateField('caption', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Optional caption"
            />
          </div>
        </div>
      );

    case 'video':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Video URL (YouTube/Vimeo)</label>
            <input
              type="url"
              value={content.url || ''}
              onChange={(e) => updateField('url', e.target.value)}
              onBlur={handleBlur}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Title</label>
            <input
              type="text"
              value={content.title || ''}
              onChange={(e) => updateField('title', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Video title"
            />
          </div>
        </div>
      );

    case 'cta':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Title</label>
            <input
              type="text"
              value={content.title || ''}
              onChange={(e) => updateField('title', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-4 py-3 text-xl font-bold bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Ready to get started?"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Description</label>
            <textarea
              value={content.description || ''}
              onChange={(e) => updateField('description', e.target.value)}
              onBlur={handleBlur}
              rows={3}
              className="w-full px-4 py-3 bg-transparent border-2 border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors resize-none"
              placeholder="Join thousands of users..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Button Text</label>
            <input
              type="text"
              value={content.buttonText || ''}
              onChange={(e) => updateField('buttonText', e.target.value)}
              onBlur={handleBlur}
              className="w-full px-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Sign Up Now"
            />
          </div>
        </div>
      );

    case 'hero-minimal':
      return <HeroMinimalEditor content={content} updateField={updateField} handleBlur={handleBlur} />;

    case 'features-grid':
      return <FeaturesGridEditor content={content} updateField={updateField} handleBlur={handleBlur} />;

    case 'stats':
      return <StatsEditor content={content} updateField={updateField} handleBlur={handleBlur} />;

    case 'testimonials':
      return <TestimonialsEditor content={content} updateField={updateField} handleBlur={handleBlur} />;

    case 'contact':
      return <ContactEditor content={content} updateField={updateField} handleBlur={handleBlur} />;

    case 'faq':
      return <FAQEditor content={content} updateField={updateField} handleBlur={handleBlur} />;

    default:
      return (
        <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded">
          <p className="text-sm text-slate-600 dark:text-slate-400">Section type: {sectionType}</p>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">Editor not yet implemented for this section type.</p>
        </div>
      );
  }
}

function LivePreview({ sectionType, content }: { sectionType: string; content: Record<string, any> }) {
  switch (sectionType) {
    case 'hero':
      return (
        <div className="relative bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 rounded-xl p-12 text-center">
          <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">{content.title || 'Untitled'}</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">{content.subtitle || 'No subtitle'}</p>
          <button className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-semibold">
            {content.ctaText || 'CTA Button'}
          </button>
        </div>
      );

    case 'text':
      const alignmentClass = content.alignment === 'center' ? 'text-center' : content.alignment === 'right' ? 'text-right' : 'text-left';
      return (
        <div className={alignmentClass}>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">{content.heading || 'Heading'}</h3>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{content.content || 'No content'}</p>
        </div>
      );

    case 'image':
      return (
        <div className="text-center">
          {content.url ? (
            <img src={content.url} alt={content.alt || ''} className="w-full h-64 object-cover rounded-lg mb-3" />
          ) : (
            <div className="w-full h-64 bg-slate-100 dark:bg-slate-900 rounded-lg flex items-center justify-center">
              <ImageIcon className="w-16 h-16 text-slate-400" />
            </div>
          )}
          {content.caption && <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{content.caption}</p>}
        </div>
      );

    case 'video':
      return (
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{content.title || 'Video'}</h3>
          <div className="bg-slate-100 dark:bg-slate-900 rounded-lg h-64 flex items-center justify-center">
            <Video className="w-16 h-16 text-slate-400" />
          </div>
          {content.url && <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 truncate">{content.url}</p>}
        </div>
      );

    case 'cta':
      return (
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-950/30 rounded-xl p-10 text-center">
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">{content.title || 'Call to Action'}</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">{content.description || 'Description'}</p>
          <button className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-semibold">
            {content.buttonText || 'Button'}
          </button>
        </div>
      );

    case 'hero-minimal':
      return <HeroMinimalPreview content={content} />;

    case 'features-grid':
      return <FeaturesGridPreview content={content} />;

    case 'stats':
      return <StatsPreview content={content} />;

    case 'testimonials':
      return <TestimonialsPreview content={content} />;

    case 'pricing':
      return <PricingPreview content={content} />;

    case 'timeline':
      return <TimelinePreview content={content} />;

    case 'faq':
      return <FAQPreview content={content} />;

    case 'team':
      return <TeamPreview content={content} />;

    case 'contact':
      return <ContactPreview content={content} />;

    case 'logo-cloud':
      return <LogoCloudPreview content={content} />;

    default:
      return <p className="text-slate-500">Preview not available</p>;
  }
}
