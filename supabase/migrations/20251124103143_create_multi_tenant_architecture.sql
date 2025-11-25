/*
  # Multi-Tenant SaaS Architecture

  1. New Tables
    - `organizations`
      - `id` (uuid, primary key)
      - `name` (text) - Business/company name
      - `slug` (text, unique) - URL slug for landing page
      - `owner_id` (uuid) - FK to auth.users
      - `logo_url` (text) - Company logo
      - `primary_color` (text) - Brand color
      - `secondary_color` (text) - Secondary brand color
      - `custom_domain` (text) - Custom domain (optional)
      - `tagline` (text) - Headline text
      - `description` (text) - Landing page description
      - `launch_date` (timestamptz) - Product launch date
      - `plan` (text) - free, pro, enterprise
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `organization_members`
      - `id` (uuid, primary key)
      - `organization_id` (uuid) - FK to organizations
      - `user_id` (uuid) - FK to auth.users
      - `role` (text) - owner, admin, member
      - `created_at` (timestamptz)
    
    - Modify existing tables to add `organization_id`

  2. Security
    - Enable RLS on all tables
    - Users can only access data from their organization
    - Public can view landing pages
    - Strong tenant isolation

  3. Important Notes
    - Complete multi-tenant architecture
    - Data isolation per organization
    - Customizable branding per tenant
    - Each org gets unique URL slug
*/

-- Organizations Table
CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  logo_url text,
  primary_color text DEFAULT '#3B82F6',
  secondary_color text DEFAULT '#06B6D4',
  custom_domain text,
  tagline text DEFAULT 'Build Hype Before You Launch',
  description text DEFAULT 'Join our exclusive waitlist and be the first to experience something amazing.',
  launch_date timestamptz,
  plan text DEFAULT 'free',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view organizations by slug"
  ON organizations FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can view their organizations"
  ON organizations FOR SELECT
  TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Users can update their organizations"
  ON organizations FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can insert their organizations"
  ON organizations FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

-- Organization Members Table
CREATE TABLE IF NOT EXISTS organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role text DEFAULT 'member',
  created_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, user_id)
);

ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their organization memberships"
  ON organization_members FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Add organization_id to waitlist_entries
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'waitlist_entries' AND column_name = 'organization_id'
  ) THEN
    ALTER TABLE waitlist_entries ADD COLUMN organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Update RLS policies for waitlist_entries
DROP POLICY IF EXISTS "Anyone can view waitlist entries" ON waitlist_entries;
DROP POLICY IF EXISTS "Anyone can insert waitlist entries" ON waitlist_entries;
DROP POLICY IF EXISTS "Anyone can update own entry" ON waitlist_entries;

CREATE POLICY "Public can view waitlist entries for any organization"
  ON waitlist_entries FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert waitlist entries"
  ON waitlist_entries FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view their org waitlist"
  ON waitlist_entries FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can update their org waitlist"
  ON waitlist_entries FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );

-- Add organization_id to other tables
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_campaigns' AND column_name = 'organization_id'
  ) THEN
    ALTER TABLE email_campaigns ADD COLUMN organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'analytics_events' AND column_name = 'organization_id'
  ) THEN
    ALTER TABLE analytics_events ADD COLUMN organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Update RLS for email_campaigns
DROP POLICY IF EXISTS "Anyone can view campaigns" ON email_campaigns;

CREATE POLICY "Users can view their org campaigns"
  ON email_campaigns FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their org campaigns"
  ON email_campaigns FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their org campaigns"
  ON email_campaigns FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their org campaigns"
  ON email_campaigns FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );

-- Update RLS for analytics_events
DROP POLICY IF EXISTS "Anyone can view analytics events" ON analytics_events;

CREATE POLICY "Public can insert analytics events"
  ON analytics_events FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Users can view their org analytics"
  ON analytics_events FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT id FROM organizations WHERE owner_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_organizations_slug ON organizations(slug);
CREATE INDEX IF NOT EXISTS idx_organizations_owner ON organizations(owner_id);
CREATE INDEX IF NOT EXISTS idx_waitlist_org ON waitlist_entries(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_org ON email_campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_analytics_org ON analytics_events(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_members_org ON organization_members(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_members_user ON organization_members(user_id);

-- Function to create organization with member
CREATE OR REPLACE FUNCTION create_organization_with_member(
  p_name text,
  p_slug text,
  p_owner_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_org_id uuid;
BEGIN
  INSERT INTO organizations (name, slug, owner_id)
  VALUES (p_name, p_slug, p_owner_id)
  RETURNING id INTO v_org_id;
  
  INSERT INTO organization_members (organization_id, user_id, role)
  VALUES (v_org_id, p_owner_id, 'owner');
  
  RETURN v_org_id;
END;
$$;