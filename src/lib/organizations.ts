import { supabase } from './supabase';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  custom_domain: string | null;
  tagline: string;
  description: string;
  launch_date: string | null;
  plan: string;
  created_at: string;
  updated_at: string;
}

export const organizationService = {
  async createOrganization(name: string, slug: string, _ownerId: string): Promise<Organization> {
    // Note: ownerId parameter is ignored since the function uses auth.uid() internally
    const { data, error } = await supabase.rpc('create_organization_with_member', {
      org_name: name,
      org_slug: slug,
    });

    if (error) throw error;

    const { data: org, error: fetchError } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', data)
      .single();

    if (fetchError) throw fetchError;
    return org;
  },

  async getOrganizationBySlug(slug: string): Promise<Organization | null> {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getMyOrganizations(userId: string): Promise<Organization[]> {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async updateOrganization(id: string, updates: Partial<Organization>) {
    const { data, error } = await supabase
      .from('organizations')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async checkSlugAvailability(slug: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('organizations')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (error) throw error;
    return !data;
  },

  generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  },
};
