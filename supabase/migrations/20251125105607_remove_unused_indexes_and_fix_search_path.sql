/*
  # Remove Unused Indexes and Fix Function Search Path

  ## 1. Remove Unused Indexes
  
  The following indexes were created for foreign keys but have not been used:
  - idx_waitlist_entries_organization_id
  - idx_user_rewards_tier_id
  - idx_organization_members_user_id
  - idx_email_campaigns_template_id
  - idx_email_logs_campaign_id
  - idx_email_logs_entry_id
  - idx_analytics_events_entry_id

  These indexes can be recreated later if query patterns change and they become needed.

  ## 2. Fix Function Search Path (Again)
  
  The create_organization_with_member function still has mutable search_path.
  Using the most secure pattern: explicit schema qualification in queries.

  ## Important Notes
  - Removing unused indexes reduces storage overhead and improves write performance
  - Indexes can be added back if usage patterns change
  - Function now uses fully qualified table names for maximum security
*/

-- =====================================================
-- 1. DROP UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_waitlist_entries_organization_id;
DROP INDEX IF EXISTS idx_user_rewards_tier_id;
DROP INDEX IF EXISTS idx_organization_members_user_id;
DROP INDEX IF EXISTS idx_email_campaigns_template_id;
DROP INDEX IF EXISTS idx_email_logs_campaign_id;
DROP INDEX IF EXISTS idx_email_logs_entry_id;
DROP INDEX IF EXISTS idx_analytics_events_entry_id;

-- =====================================================
-- 2. FIX FUNCTION SEARCH PATH WITH SCHEMA QUALIFICATION
-- =====================================================

-- Drop existing function
DROP FUNCTION IF EXISTS create_organization_with_member(text, text);

-- Recreate with explicit schema qualification (most secure approach)
CREATE OR REPLACE FUNCTION public.create_organization_with_member(
  org_name text,
  org_slug text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  new_org_id uuid;
  current_user_id uuid;
BEGIN
  -- Get current user ID from auth schema
  current_user_id := auth.uid();
  
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Insert organization with fully qualified table name
  INSERT INTO public.organizations (name, slug, owner_id)
  VALUES (org_name, org_slug, current_user_id)
  RETURNING id INTO new_org_id;

  -- Insert organization member with fully qualified table name
  INSERT INTO public.organization_members (organization_id, user_id, role)
  VALUES (new_org_id, current_user_id, 'owner');

  RETURN new_org_id;
END;
$$;