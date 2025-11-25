/*
  # Cleanup Unused Indexes and Fix Remaining Security Issues

  ## 1. Remove Unused Indexes
  
  The following indexes have not been used and can be safely removed:
  - idx_waitlist_referral_code
  - idx_waitlist_org
  - idx_user_rewards_entry
  - idx_user_rewards_tier
  - idx_reward_tiers_position
  - idx_milestones_referrals
  - idx_org_members_org
  - idx_org_members_user
  - idx_campaigns_status
  - idx_campaigns_scheduled
  - idx_email_campaigns_template_id
  - idx_email_logs_campaign
  - idx_email_logs_entry
  - idx_user_tags_entry
  - idx_analytics_entry
  - idx_analytics_type
  - idx_analytics_created

  ## 2. Fix Multiple Permissive Policies

  Remove duplicate policy for organizations table where both authenticated and
  public roles have SELECT permissions, causing confusion.

  ## 3. Fix Function Search Path

  Ensure create_organization_with_member function has proper immutable search_path.

  ## Important Notes
  - Indexes can be recreated later if needed
  - Policies are consolidated for clarity
  - No data is lost in this migration
*/

-- =====================================================
-- 1. DROP UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_waitlist_referral_code;
DROP INDEX IF EXISTS idx_waitlist_org;
DROP INDEX IF EXISTS idx_user_rewards_entry;
DROP INDEX IF EXISTS idx_user_rewards_tier;
DROP INDEX IF EXISTS idx_reward_tiers_position;
DROP INDEX IF EXISTS idx_milestones_referrals;
DROP INDEX IF EXISTS idx_org_members_org;
DROP INDEX IF EXISTS idx_org_members_user;
DROP INDEX IF EXISTS idx_campaigns_status;
DROP INDEX IF EXISTS idx_campaigns_scheduled;
DROP INDEX IF EXISTS idx_email_campaigns_template_id;
DROP INDEX IF EXISTS idx_email_logs_campaign;
DROP INDEX IF EXISTS idx_email_logs_entry;
DROP INDEX IF EXISTS idx_user_tags_entry;
DROP INDEX IF EXISTS idx_analytics_entry;
DROP INDEX IF EXISTS idx_analytics_type;
DROP INDEX IF EXISTS idx_analytics_created;

-- =====================================================
-- 2. FIX MULTIPLE PERMISSIVE POLICIES - ORGANIZATIONS
-- =====================================================

-- Keep the public policy for anon users and the authenticated policy separate
-- Drop the duplicate authenticated SELECT that conflicts
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;

-- Recreate with proper separation: authenticated users see their orgs
CREATE POLICY "Users can view their organizations"
  ON organizations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organizations.id
      AND organization_members.user_id = (select auth.uid())
    )
  );

-- Update the public policy to only apply to anon role
DROP POLICY IF EXISTS "Public can view organizations by slug" ON organizations;

CREATE POLICY "Public can view organizations by slug"
  ON organizations
  FOR SELECT
  TO anon
  USING (true);

-- =====================================================
-- 3. VERIFY FUNCTION SEARCH PATH IS FIXED
-- =====================================================

-- Recreate function to ensure search_path is properly set
DROP FUNCTION IF EXISTS create_organization_with_member(text, text);

CREATE OR REPLACE FUNCTION create_organization_with_member(
  org_name text,
  org_slug text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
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