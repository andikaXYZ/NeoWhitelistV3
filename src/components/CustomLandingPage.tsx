import { useState, useEffect } from 'react';
import { Organization } from '../lib/organizations';
import { landingPageService, LandingPageSection } from '../lib/landingPageBuilder';
import ThemeToggle from './ThemeToggle';

interface CustomLandingPageProps {
  organization: Organization;
  onJoinWaitlist: () => void;
}

export default function CustomLandingPage({ organization, onJoinWaitlist }: CustomLandingPageProps) {
  const [sections, setSections] = useState<LandingPageSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLandingPage();
  }, [organization.id]);

  const loadLandingPage = async () => {
    try {
      const { sections } = await landingPageService.getPublicTemplate(organization.id);
      setSections(sections);
    } catch (error) {
      console.error('Error loading landing page:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  const primaryColor = organization.primary_color || '#3B82F6';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {organization.logo_url && (
                <img
                  src={organization.logo_url}
                  alt={organization.name}
                  className="h-8 w-8 rounded-lg object-cover"
                />
              )}
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">{organization.name}</h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main>
        {sections.map((section) => (
          <SectionRenderer
            key={section.id}
            section={section}
            primaryColor={primaryColor}
            onJoinWaitlist={onJoinWaitlist}
          />
        ))}

        {sections.length === 0 && (
          <div className="container mx-auto px-4 py-20 text-center">
            <p className="text-slate-600 dark:text-slate-400">No content available yet.</p>
          </div>
        )}
      </main>
    </div>
  );
}

interface SectionRendererProps {
  section: LandingPageSection;
  primaryColor: string;
  onJoinWaitlist: () => void;
}

function SectionRenderer({ section, primaryColor, onJoinWaitlist }: SectionRendererProps) {
  const content = section.content;

  switch (section.section_type) {
    case 'hero':
      return (
        <section
          className="relative py-20 sm:py-32"
          style={{
            backgroundImage: content.backgroundImage ? `url(${content.backgroundImage})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {content.backgroundImage && (
            <div className="absolute inset-0 bg-black/50" />
          )}
          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className={`text-4xl sm:text-5xl md:text-6xl font-bold mb-6 ${content.backgroundImage ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                {content.title}
              </h1>
              <p className={`text-lg sm:text-xl mb-8 ${content.backgroundImage ? 'text-slate-200' : 'text-slate-600 dark:text-slate-400'}`}>
                {content.subtitle}
              </p>
              {content.ctaText && (
                <button
                  onClick={onJoinWaitlist}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
                  style={{ background: `linear-gradient(to right, ${primaryColor}, ${primaryColor}dd)` }}
                >
                  {content.ctaText}
                </button>
              )}
            </div>
          </div>
        </section>
      );

    case 'text':
      return (
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6">
            <div className={`max-w-4xl mx-auto text-${content.alignment || 'left'}`}>
              {content.heading && (
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-6">
                  {content.heading}
                </h2>
              )}
              <div className="text-lg text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                {content.content}
              </div>
            </div>
          </div>
        </section>
      );

    case 'image':
      return (
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-4xl mx-auto">
              {content.url && (
                <div className="rounded-2xl overflow-hidden shadow-xl">
                  <img
                    src={content.url}
                    alt={content.alt || 'Image'}
                    className="w-full h-auto"
                  />
                </div>
              )}
              {content.caption && (
                <p className="text-center text-slate-600 dark:text-slate-400 mt-4">
                  {content.caption}
                </p>
              )}
            </div>
          </div>
        </section>
      );

    case 'video':
      return (
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-4xl mx-auto">
              {content.title && (
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6 text-center">
                  {content.title}
                </h2>
              )}
              {content.url && (
                <div className="aspect-video rounded-2xl overflow-hidden shadow-xl bg-slate-900">
                  <iframe
                    src={getEmbedUrl(content.url)}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      );

    case 'gallery':
      return (
        <section className="py-16">
          <div className="container mx-auto px-4 sm:px-6">
            <div
              className="grid gap-6"
              style={{
                gridTemplateColumns: `repeat(${content.columns || 3}, minmax(0, 1fr))`,
              }}
            >
              {content.images?.map((image: any, index: number) => (
                <div key={index} className="rounded-xl overflow-hidden shadow-lg">
                  <img
                    src={image.url}
                    alt={image.alt || `Gallery image ${index + 1}`}
                    className="w-full h-64 object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'testimonials':
      return (
        <section className="py-16 bg-slate-100 dark:bg-slate-800">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-3 gap-8">
              {content.testimonials?.map((testimonial: any, index: number) => (
                <div key={index} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg">
                  {testimonial.avatar && (
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-16 h-16 rounded-full mb-4 object-cover"
                    />
                  )}
                  <p className="text-slate-600 dark:text-slate-400 mb-4 italic">
                    "{testimonial.quote}"
                  </p>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {testimonial.name}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cta':
      return (
        <section
          className="py-20"
          style={{ background: `linear-gradient(to right, ${primaryColor}15, ${primaryColor}05)` }}
        >
          <div className="container mx-auto px-4 sm:px-6">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                {content.title}
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
                {content.description}
              </p>
              {content.buttonText && (
                <button
                  onClick={onJoinWaitlist}
                  className="px-8 py-4 text-white text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
                  style={{ background: primaryColor }}
                >
                  {content.buttonText}
                </button>
              )}
            </div>
          </div>
        </section>
      );

    default:
      return null;
  }
}

function getEmbedUrl(url: string): string {
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    const videoId = url.includes('youtu.be')
      ? url.split('youtu.be/')[1]?.split('?')[0]
      : url.split('v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }

  if (url.includes('vimeo.com')) {
    const videoId = url.split('vimeo.com/')[1]?.split('?')[0];
    return `https://player.vimeo.com/video/${videoId}`;
  }

  return url;
}
