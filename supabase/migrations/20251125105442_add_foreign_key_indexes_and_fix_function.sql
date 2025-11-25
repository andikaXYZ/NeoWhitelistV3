/*
  # Add Indexes for Foreign Keys and Fix Function Search Path

  ## 1. Add Missing Indexes on Foreign Keys
  
  Adding indexes on foreign key columns to optimize query performance:
  - analytics_events.entry_id
  - email_campaigns.template_id
  - email_logs.campaign_id
  - email_logs.entry_id
  - organization_members.user_id
  - user_rewards.tier_id
  - waitlist_entries.organization_id

  ## 2. Fix Function Search Path
  
  Recreate create_organization_with_member function with proper immutable search_path
  to prevent potential security issues.

  ## Important Notes
  - Indexes improve JOIN performance and foreign key lookups
  - Function security is enhanced with fixed search_path
  - No data is affected by these changes
*/

-- =====================================================
-- 1. ADD INDEXES FOR FOREIGN KEYS
-- =====================================================

-- Index for analytics_events.entry_id foreign key
CREATE INDEX IF NOT EXISTS idx_analytics_events_entry_id 
  ON analytics_events(entry_id);

-- Index for email_campaigns.template_id foreign key
CREATE INDEX IF NOT EXISTS idx_email_campaigns_template_id 
  ON email_campaigns(template_id);

-- Index for email_logs.campaign_id foreign key
CREATE INDEX IF NOT EXISTS idx_email_logs_campaign_id 
  ON email_logs(campaign_id);

-- Index for email_logs.entry_id foreign key
CREATE INDEX IF NOT EXISTS idx_email_logs_entry_id 
  ON email_logs(entry_id);

-- Index for organization_members.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_organization_members_user_id 
  ON organization_members(user_id);

-- Index for user_rewards.tier_id foreign key
CREATE INDEX IF NOT EXISTS idx_user_rewards_tier_id 
  ON user_rewards(tier_id);

-- Index for waitlist_entries.organization_id foreign key
CREATE INDEX IF NOT EXISTS idx_waitlist_entries_organization_id 
  ON waitlist_entries(organization_id);

-- =====================================================
-- 2. FIX FUNCTION SEARCH PATH
-- =====================================================

-- Drop existing function
DROP FUNCTION IF EXISTS create_organization_with_member(text, text);

-- Recreate with proper security settings
CREATE OR REPLACE FUNCTION create_organization_with_member(
  org_name text,
  org_slug text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  new_org_id uuid;
  current_user_id uuid;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Insert organization
  INSERT INTO organizations (name, slug, owner_id)
  VALUES (org_name, org_slug, current_user_id)
  RETURNING id INTO new_org_id;

  -- Insert organization member
  INSERT INTO organization_members (organization_id, user_id, role)
  VALUES (new_org_id, current_user_id, 'owner');

  RETURN new_org_id;
END;
$$;