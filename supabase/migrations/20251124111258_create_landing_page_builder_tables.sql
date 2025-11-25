/*
  # Landing Page Builder Tables

  ## Overview
  This migration creates tables for a flexible landing page builder system that allows
  organization owners to customize their waitlist landing pages with various sections
  and content blocks.

  ## New Tables

  ### `landing_page_templates`
  Stores custom landing page configurations for each organization
  - `id` (uuid, primary key)
  - `organization_id` (uuid, foreign key to organizations)
  - `name` (text) - Template name
  - `is_active` (boolean) - Whether this template is currently live
  - `custom_css` (text) - Optional custom CSS
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `landing_page_sections`
  Stores individual sections that make up a landing page
  - `id` (uuid, primary key)
  - `template_id` (uuid, foreign key to landing_page_templates)
  - `section_type` (text) - Type: hero, gallery, testimonials, cta, text, video, footer, etc.
  - `section_order` (integer) - Order of section on page
  - `is_visible` (boolean) - Whether section is visible
  - `content` (jsonb) - Flexible JSON structure for section content
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Only authenticated organization owners can manage their landing pages
  - Public read access for viewing published landing pages

  ## Indexes
  - Index on organization_id for fast lookups
  - Index on template_id and section_order for efficient section ordering
*/

-- Create landing_page_templates table
CREATE TABLE IF NOT EXISTS landing_page_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Default Template',
  is_active boolean NOT NULL DEFAULT true,
  custom_css text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, name)
);

-- Create landing_page_sections table
CREATE TABLE IF NOT EXISTS landing_page_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid NOT NULL REFERENCES landing_page_templates(id) ON DELETE CASCADE,
  section_type text NOT NULL,
  section_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  content jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_landing_page_templates_org 
  ON landing_page_templates(organization_id);

CREATE INDEX IF NOT EXISTS idx_landing_page_sections_template 
  ON landing_page_sections(template_id, section_order);

-- Enable RLS
ALTER TABLE landing_page_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE landing_page_sections ENABLE ROW LEVEL SECURITY;

-- RLS Policies for landing_page_templates

-- Organization owners can view their templates
CREATE POLICY "Owners can view own templates"
  ON landing_page_templates
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = landing_page_templates.organization_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Organization owners can insert their templates
CREATE POLICY "Owners can create templates"
  ON landing_page_templates
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = landing_page_templates.organization_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Organization owners can update their templates
CREATE POLICY "Owners can update own templates"
  ON landing_page_templates
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = landing_page_templates.organization_id
      AND organizations.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = landing_page_templates.organization_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Organization owners can delete their templates
CREATE POLICY "Owners can delete own templates"
  ON landing_page_templates
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organizations
      WHERE organizations.id = landing_page_templates.organization_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Public can view active templates (for rendering landing pages)
CREATE POLICY "Public can view active templates"
  ON landing_page_templates
  FOR SELECT
  TO anon
  USING (is_active = true);

-- RLS Policies for landing_page_sections

-- Organization owners can view sections of their templates
CREATE POLICY "Owners can view own sections"
  ON landing_page_sections
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM landing_page_templates
      JOIN organizations ON organizations.id = landing_page_templates.organization_id
      WHERE landing_page_templates.id = landing_page_sections.template_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Organization owners can insert sections
CREATE POLICY "Owners can create sections"
  ON landing_page_sections
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM landing_page_templates
      JOIN organizations ON organizations.id = landing_page_templates.organization_id
      WHERE landing_page_templates.id = landing_page_sections.template_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Organization owners can update sections
CREATE POLICY "Owners can update own sections"
  ON landing_page_sections
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM landing_page_templates
      JOIN organizations ON organizations.id = landing_page_templates.organization_id
      WHERE landing_page_templates.id = landing_page_sections.template_id
      AND organizations.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM landing_page_templates
      JOIN organizations ON organizations.id = landing_page_templates.organization_id
      WHERE landing_page_templates.id = landing_page_sections.template_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Organization owners can delete sections
CREATE POLICY "Owners can delete own sections"
  ON landing_page_sections
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM landing_page_templates
      JOIN organizations ON organizations.id = landing_page_templates.organization_id
      WHERE landing_page_templates.id = landing_page_sections.template_id
      AND organizations.owner_id = auth.uid()
    )
  );

-- Public can view visible sections of active templates
CREATE POLICY "Public can view visible sections"
  ON landing_page_sections
  FOR SELECT
  TO anon
  USING (
    is_visible = true
    AND EXISTS (
      SELECT 1 FROM landing_page_templates
      WHERE landing_page_templates.id = landing_page_sections.template_id
      AND landing_page_templates.is_active = true
    )
  );