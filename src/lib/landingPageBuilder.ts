import { supabase } from './supabase';

export interface LandingPageSection {
  id: string;
  template_id: string;
  section_type: string;
  section_order: number;
  is_visible: boolean;
  content: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface LandingPageTemplate {
  id: string;
  organization_id: string;
  name: string;
  is_active: boolean;
  custom_css: string | null;
  created_at: string;
  updated_at: string;
}

export const landingPageService = {
  async getOrCreateTemplate(organizationId: string): Promise<LandingPageTemplate> {
    const { data: existing, error: fetchError } = await supabase
      .from('landing_page_templates')
      .select('*')
      .eq('organization_id', organizationId)
      .maybeSingle();

    if (existing) return existing;

    const { data, error } = await supabase
      .from('landing_page_templates')
      .insert({
        organization_id: organizationId,
        name: 'Default Template',
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getTemplateSections(templateId: string): Promise<LandingPageSection[]> {
    const { data, error } = await supabase
      .from('landing_page_sections')
      .select('*')
      .eq('template_id', templateId)
      .order('section_order', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createSection(
    templateId: string,
    sectionType: string,
    content: Record<string, any>,
    order: number
  ): Promise<LandingPageSection> {
    const { data, error } = await supabase
      .from('landing_page_sections')
      .insert({
        template_id: templateId,
        section_type: sectionType,
        section_order: order,
        content,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateSection(
    sectionId: string,
    updates: Partial<LandingPageSection>
  ): Promise<void> {
    const { error } = await supabase
      .from('landing_page_sections')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', sectionId);

    if (error) throw error;
  },

  async deleteSection(sectionId: string): Promise<void> {
    const { error } = await supabase
      .from('landing_page_sections')
      .delete()
      .eq('id', sectionId);

    if (error) throw error;
  },

  async reorderSections(sections: { id: string; order: number }[]): Promise<void> {
    const updates = sections.map((section) =>
      supabase
        .from('landing_page_sections')
        .update({ section_order: section.order })
        .eq('id', section.id)
    );

    await Promise.all(updates);
  },

  async getPublicTemplate(organizationId: string): Promise<{
    template: LandingPageTemplate | null;
    sections: LandingPageSection[];
  }> {
    const { data: template } = await supabase
      .from('landing_page_templates')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('is_active', true)
      .maybeSingle();

    if (!template) {
      return { template: null, sections: [] };
    }

    const { data: sections } = await supabase
      .from('landing_page_sections')
      .select('*')
      .eq('template_id', template.id)
      .eq('is_visible', true)
      .order('section_order', { ascending: true });

    return { template, sections: sections || [] };
  },
};
